/**
 * useChat Hook
 *
 * Custom hook for managing real-time chat state and Socket.IO connection.
 *
 * Responsibilities:
 * - Manage message history state
 * - Subscribe to Socket.IO events (chat:message, chat:history, chat:typing-indicator, chat:presence, chat:read-receipt)
 * - Handle reconnection and auto-rejoin room
 * - Deduplication of messages by ID
 * - Auto-scroll detection and message pagination
 * - Typing indicator debouncing
 * - Mark as read integration with store
 */

"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useChatStore } from "@/stores/useChatStore";
import { getChatMessages } from "@/lib/actions/chat.actions";
import { toast } from "sonner";
import type { ChatMessage, RequestStatus } from "@/types/domain";

interface UseChatProps {
  joinRequestId: string;
  currentUserId: string;
  onMessageReceived?: (message: ChatMessage) => void;
  onOfferAccepted?: (price: number) => void;
  onOfferRejected?: () => void;
}

interface UseChatReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  isConnected: boolean;
  isOtherUserOnline: boolean;
  isTyping: boolean;
  hasMore: boolean;
  currentPage: number;
  sendMessage: (content: string, messageType?: string, metadata?: Record<string, unknown>) => void;
  sendTypingIndicator: (isTyping: boolean) => void;
  markAsRead: (messageIds: string[]) => void;
  loadMoreMessages: (page: number) => void;
}

export function useChat({
  joinRequestId,
  currentUserId,
  onMessageReceived,
  onOfferAccepted,
  onOfferRejected,
}: UseChatProps): UseChatReturn {
  const socketRef = useRef<Socket | null>(null);
  const messageMapRef = useRef<Map<string, ChatMessage>>(new Map());
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Stable refs for parent-provided callbacks. Avoids the socket useEffect
  // from re-running (and disconnecting/reconnecting) every time the parent
  // re-renders with new inline function references.
  const onMessageReceivedRef = useRef(onMessageReceived);
  const onOfferAcceptedRef = useRef(onOfferAccepted);
  const onOfferRejectedRef = useRef(onOfferRejected);
  onMessageReceivedRef.current = onMessageReceived;
  onOfferAcceptedRef.current = onOfferAccepted;
  onOfferRejectedRef.current = onOfferRejected;

  const setActiveRoom = useChatStore((state) => state.setActiveRoom);
  const clearUnread = useChatStore((state) => state.clearUnread);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [isOtherUserOnline, setIsOtherUserOnline] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);

  const refetchLatestMessages = useCallback(async () => {
    const result = await getChatMessages(joinRequestId, 0);
    if (!result.success || !result.data) {
      console.error("[useChat] Failed to refetch history", result.error);
      return;
    }

    messageMapRef.current.clear();
    result.data.forEach((msg) => {
      messageMapRef.current.set(msg.id, msg);
    });

    const deducedMessages = Array.from(messageMapRef.current.values()).sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );

    setMessages(deducedMessages);
    setCurrentPage(0);
    setHasMore(result.data.length === 50);
    setIsLoading(false);
  }, [joinRequestId]);

  // Initialize Socket.IO connection
  useEffect(() => {
    const socket = io(undefined, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;

    // =====================================================================
    // Connection events
    // =====================================================================
    socket.on("connect", () => {
      setIsConnected(true);

      // Rejoin room on reconnect
      socket.emit("chat:join-room", { joinRequestId }, (error: unknown, _result: unknown) => {
        if (error) {
          console.error("[useChat] Failed to rejoin room:", error);
        }
      });

      void refetchLatestMessages();
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
      setIsOtherUserOnline(false);
    });

    // =====================================================================
    // Chat events
    // =====================================================================
    socket.on("chat:history", (payload: { messages: ChatMessage[] }) => {
      // Deduplicate and set initial state
      payload.messages.forEach((msg) => {
        messageMapRef.current.set(msg.id, msg);
      });

      const deducedMessages = Array.from(messageMapRef.current.values()).sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );

      setMessages(deducedMessages);
      setIsLoading(false);

      // Assume there are more messages if we got a full page
      setHasMore(payload.messages.length === 50);
    });

    socket.on("chat:message", (payload: { message: ChatMessage }) => {
      const msg = payload.message;

      // Deduplicate
      if (messageMapRef.current.has(msg.id)) {
        return;
      }

      messageMapRef.current.set(msg.id, msg);

      setMessages((prev) => [...prev, msg]);

      // Callback
      onMessageReceivedRef.current?.(msg);

      // Handle special message types
      if (msg.messageType === "ACCEPT_OFFER" && msg.metadata?.offerAmount) {
        onOfferAcceptedRef.current?.(msg.metadata.offerAmount as number);
      } else if (msg.messageType === "REJECT_OFFER") {
        onOfferRejectedRef.current?.();
      }

      // Increment unread if offscreen — use getState() to avoid adding the
      // Zustand action to the socket effect's dependency array.
      if (msg.recipientId === currentUserId && msg.senderId !== currentUserId) {
        const activeRoom = useChatStore.getState().activeRoomId;
        if (activeRoom !== joinRequestId) {
          useChatStore.getState().incrementUnread(joinRequestId);
        }
      }

      // Auto-scroll check: if within 100px of bottom, scroll to bottom
      if (scrollContainerRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
        if (scrollHeight - scrollTop - clientHeight <= 100) {
          setTimeout(() => {
            if (scrollContainerRef.current) {
              scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
            }
          }, 0);
        }
      }
    });

    socket.on("chat:typing-indicator", (payload: { isTyping: boolean; userId: string }) => {
      if (payload.userId !== currentUserId) {
        setIsTyping(payload.isTyping);
      }
    });

    socket.on("chat:presence", (payload: { isOnline: boolean; userId: string }) => {
      if (payload.userId !== currentUserId) {
        setIsOtherUserOnline(payload.isOnline);
      }
    });

    socket.on("chat:read-receipt", (payload: { messageIds: string[]; readBy: string }) => {
      // Update local message state
      setMessages((prev) =>
        prev.map((msg) => (payload.messageIds.includes(msg.id) ? { ...msg, isRead: true } : msg)),
      );

      // Update message map
      payload.messageIds.forEach((id) => {
        const msg = messageMapRef.current.get(id);
        if (msg) {
          messageMapRef.current.set(id, { ...msg, isRead: true });
        }
      });
    });

    socket.on(
      "chat:status-update",
      (payload: { joinRequestId: string; status: RequestStatus; finalPrice?: number }) => {
        if (payload.joinRequestId !== joinRequestId) {
          return;
        }

        if (payload.status === "ACCEPTED" && payload.finalPrice) {
          onOfferAcceptedRef.current?.(payload.finalPrice);
          return;
        }

        if (payload.status === "DECLINED" || payload.status === "CANCELLED") {
          onOfferRejectedRef.current?.();
        }
      },
    );

    socket.on("chat:error", (payload: { code: string; message: string }) => {
      const userMessage =
        payload.code === "UNAUTHORIZED"
          ? "You are not allowed to access this chat."
          : payload.code === "VALIDATION_ERROR"
            ? "Invalid chat request. Please try again."
            : payload.code === "RATE_LIMIT"
              ? "You're sending messages too quickly."
              : "Something went wrong with chat. Please retry.";

      toast.error(userMessage);
      console.error("[useChat] Socket error:", payload.code, payload.message);
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("chat:history");
      socket.off("chat:message");
      socket.off("chat:typing-indicator");
      socket.off("chat:presence");
      socket.off("chat:read-receipt");
      socket.off("chat:status-update");
      socket.off("chat:error");
      socket.disconnect();
    };
    // Only stable values in deps: joinRequestId/currentUserId are primitives;
    // refetchLatestMessages is a useCallback that only changes when joinRequestId
    // changes (same condition that should tear down the socket anyway).
    // Callback props are accessed via refs above to break the infinite loop.
  }, [joinRequestId, currentUserId, refetchLatestMessages]);

  // Join room on mount
  useEffect(() => {
    if (!socketRef.current) return;

    setActiveRoom(joinRequestId);

    socketRef.current.emit(
      "chat:join-room",
      { joinRequestId },
      (error: unknown, _result: unknown) => {
        if (error) {
          console.error("[useChat] Failed to join room:", error);
        }
      },
    );

    // Clear unread on mount since user is viewing
    clearUnread(joinRequestId);

    return () => {
      setActiveRoom(null);
      if (socketRef.current) {
        socketRef.current.emit("chat:leave-room", { joinRequestId });
      }
    };
  }, [joinRequestId, setActiveRoom, clearUnread]);

  // Public methods
  const sendMessage = useCallback(
    (content: string, messageType: string = "TEXT", metadata?: Record<string, unknown>) => {
      if (!socketRef.current) {
        console.error("[useChat] Socket not initialized");
        return;
      }

      socketRef.current.emit(
        "chat:send-message",
        {
          joinRequestId,
          content,
          messageType,
          metadata,
        },
        (error: unknown, _result: unknown) => {
          if (error) {
            console.error("[useChat] Failed to send message:", error);
          }
        },
      );
    },
    [joinRequestId],
  );

  const sendTypingIndicator = useCallback(
    (typing: boolean) => {
      if (!socketRef.current) {
        return;
      }

      if (typing) {
        // Debounce: only emit once per 2 seconds
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }

        socketRef.current.emit("chat:typing", {
          joinRequestId,
          isTyping: true,
        });

        typingTimeoutRef.current = setTimeout(() => {
          socketRef.current?.emit("chat:typing", {
            joinRequestId,
            isTyping: false,
          });
          typingTimeoutRef.current = null;
        }, 2000);
      } else {
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
          typingTimeoutRef.current = null;
        }

        socketRef.current.emit("chat:typing", {
          joinRequestId,
          isTyping: false,
        });
      }
    },
    [joinRequestId],
  );

  const markAsRead = useCallback(
    (messageIds: string[]) => {
      if (!socketRef.current || messageIds.length === 0) {
        return;
      }

      socketRef.current.emit(
        "chat:mark-read",
        {
          joinRequestId,
          messageIds,
        },
        (error: unknown, _result: unknown) => {
          if (error) {
            console.error("[useChat] Failed to mark as read:", error);
          }
        },
      );
    },
    [joinRequestId],
  );

  const loadMoreMessages = useCallback(
    async (page: number) => {
      setIsLoading(true);
      try {
        const result = await getChatMessages(joinRequestId, page);
        if (!result.success || !result.data) {
          console.error("[useChat] Failed to load messages:", result.error);
          return;
        }

        // Add fetched messages to the message map (deduplicates by id)
        result.data.forEach((msg) => {
          messageMapRef.current.set(msg.id, msg);
        });

        // Reconstruct messages array in chronological order
        const deducedMessages = Array.from(messageMapRef.current.values()).sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        );

        setMessages(deducedMessages);
        setCurrentPage(page);

        // If we got fewer than 50 messages, we've reached the end
        const pageSize = 50;
        setHasMore(result.data.length === pageSize);
      } catch (error) {
        console.error("[useChat] loadMoreMessages error:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [joinRequestId],
  );

  return {
    messages,
    isLoading,
    isConnected,
    isOtherUserOnline,
    isTyping,
    hasMore,
    currentPage,
    sendMessage,
    sendTypingIndicator,
    markAsRead,
    loadMoreMessages,
  };
}
