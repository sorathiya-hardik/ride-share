/**
 * Chat Socket.IO Handler
 *
 * Manages all real-time chat events:
 * - chat:join-room, chat:leave-room, chat:send-message, chat:typing, chat:mark-read
 *
 * Auth: Validates users via NextAuth session in socket.handshake
 * Rate limiting: 10 messages/min per user
 * Security: HTML strip on all content, re-validate participant auth on join
 */

import { Server, Socket } from "socket.io";
import { getToken } from "next-auth/jwt";
import xss from "xss";
import { db } from "@/lib/db";
import {
  SendMessagePayloadSchema,
  JoinRoomSchema,
  MarkReadSchema,
  TypingIndicatorSchema,
} from "@/lib/validators";
import { Prisma, type ChatMessage as PrismaChatMessage } from "@prisma/client";
import type { RequestStatus } from "@/types/domain";

// Types
interface SocketData {
  userId: string;
  joinedRooms: Set<string>;
  typingTimers: Map<string, NodeJS.Timeout>; // "${joinRequestId}:${userId}" -> timer
}

// Rate limiting: 10 messages per minute per user
const MESSAGE_RATE_LIMIT = 10;
const MESSAGE_RATE_WINDOW = 60000; // 1 minute in ms

// Typing indicator auto-clear: 5 seconds
const TYPING_AUTO_CLEAR_MS = 5000;

// Global per-user rate limiting to prevent reconnect bypass.
const userRateLimitMap = new Map<string, number[]>();

// Server-side presence tracking with reference counting per room/user.
const presenceCounts = new Map<string, Map<string, number>>();

type ChatErrorCode = "UNAUTHORIZED" | "VALIDATION_ERROR" | "RATE_LIMIT" | "SERVER_ERROR";

function emitChatError(socket: Socket, code: ChatErrorCode, message: string, details?: unknown) {
  socket.emit("chat:error", {
    code,
    message,
    details,
  });
}

function normalizeJoinRoomPayload(payload: unknown): unknown {
  if (typeof payload === "string") {
    return { joinRequestId: payload };
  }

  if (payload && typeof payload === "object") {
    const payloadRecord = payload as Record<string, unknown>;
    if (
      typeof payloadRecord.joinRequestId !== "string" &&
      typeof payloadRecord.roomId === "string"
    ) {
      return { joinRequestId: payloadRecord.roomId };
    }
  }

  return payload;
}

function addPresence(joinRequestId: string, userId: string): boolean {
  const roomMap = presenceCounts.get(joinRequestId) ?? new Map<string, number>();
  const nextCount = (roomMap.get(userId) ?? 0) + 1;
  roomMap.set(userId, nextCount);
  presenceCounts.set(joinRequestId, roomMap);
  return nextCount === 1;
}

function removePresence(joinRequestId: string, userId: string): boolean {
  const roomMap = presenceCounts.get(joinRequestId);
  if (!roomMap) {
    return false;
  }

  const current = roomMap.get(userId) ?? 0;
  if (current <= 1) {
    roomMap.delete(userId);
  } else {
    roomMap.set(userId, current - 1);
  }

  if (roomMap.size === 0) {
    presenceCounts.delete(joinRequestId);
  }

  return current <= 1;
}

/**
 * Extract user ID from NextAuth session in socket handshake
 */
async function extractUserFromSocket(socket: Socket): Promise<string | null> {
  try {
    const handshakeRequest = socket.handshake as unknown as Parameters<typeof getToken>[0]["req"];

    const token = await getToken({
      req: handshakeRequest,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token?.sub) {
      return null;
    }

    return token.sub;
  } catch (error) {
    console.error("[Chat Auth] Failed to extract token:", error);
    return null;
  }
}

/**
 * Check if user is a participant in a JoinRequest
 */
async function isParticipant(joinRequestId: string, userId: string): Promise<boolean> {
  try {
    const joinRequest = await db.joinRequest.findUnique({
      where: { id: joinRequestId },
      select: { passengerId: true, ride: { select: { creatorId: true } } },
    });

    if (!joinRequest) {
      return false;
    }

    return joinRequest.passengerId === userId || joinRequest.ride.creatorId === userId;
  } catch (error) {
    console.error("[Chat Auth] Failed to verify participant:", error);
    return false;
  }
}

/**
 * Check rate limit for message sending
 */
function checkRateLimit(userId: string, joinRequestId: string): boolean {
  const now = Date.now();
  const key = `${userId}:${joinRequestId}`;
  const timestamps = userRateLimitMap.get(key) ?? [];

  // Remove timestamps older than 1 minute
  const recentTimestamps = timestamps.filter((timestamp) => now - timestamp < MESSAGE_RATE_WINDOW);

  if (recentTimestamps.length >= MESSAGE_RATE_LIMIT) {
    return false;
  }

  recentTimestamps.push(now);
  userRateLimitMap.set(key, recentTimestamps);
  return true;
}

/**
 * Serialize ChatMessage for socket emit
 */
function serializeMessage(msg: PrismaChatMessage) {
  return {
    id: msg.id,
    joinRequestId: msg.joinRequestId,
    senderId: msg.senderId,
    recipientId: msg.recipientId,
    content: msg.content,
    messageType: msg.messageType,
    metadata: msg.metadata,
    isRead: msg.isRead,
    readAt: msg.readAt?.toISOString() || null,
    createdAt: msg.createdAt.toISOString(),
    updatedAt: msg.updatedAt.toISOString(),
  };
}

async function emitSystemMessageToRoom(params: {
  joinRequestId: string;
  senderId: string;
  recipientId: string;
  content: string;
  metadata?: Record<string, unknown>;
  io: Server;
}) {
  const systemMessage = await db.chatMessage.create({
    data: {
      joinRequestId: params.joinRequestId,
      senderId: params.senderId,
      recipientId: params.recipientId,
      content: params.content,
      messageType: "SYSTEM",
      metadata: params.metadata as Prisma.InputJsonValue | undefined,
    },
  });

  params.io.to(`chat:${params.joinRequestId}`).emit("chat:message", {
    message: serializeMessage(systemMessage),
  });
}

async function updateJoinRequestFromOfferAction(params: {
  joinRequestId: string;
  messageType: string;
  metadata?: Record<string, unknown>;
}) {
  if (params.messageType === "COUNTER_OFFER") {
    const counterPrice = Number(params.metadata?.offerAmount ?? 0);
    if (Number.isFinite(counterPrice) && counterPrice > 0) {
      await db.joinRequest.update({
        where: { id: params.joinRequestId },
        data: {
          status: "COUNTER_OFFERED",
          counterPrice,
        },
      });

      return {
        status: "COUNTER_OFFERED" as RequestStatus,
        finalPrice: counterPrice,
      };
    }
  }

  if (params.messageType === "ACCEPT_OFFER") {
    const acceptedPrice = Number(params.metadata?.offerAmount ?? 0);

    await db.joinRequest.update({
      where: { id: params.joinRequestId },
      data: {
        status: "ACCEPTED",
      },
    });

    return {
      status: "ACCEPTED" as RequestStatus,
      finalPrice: Number.isFinite(acceptedPrice) && acceptedPrice > 0 ? acceptedPrice : undefined,
    };
  }

  if (params.messageType === "REJECT_OFFER") {
    await db.joinRequest.update({
      where: { id: params.joinRequestId },
      data: {
        status: "DECLINED",
      },
    });

    return {
      status: "DECLINED" as RequestStatus,
      finalPrice: undefined,
    };
  }

  return null;
}

/**
 * Register all chat handlers on a socket connection
 */
export async function registerChatHandlers(io: Server, socket: Socket) {
  // Initialize socket data
  const socketData: SocketData = {
    userId: "",
    joinedRooms: new Set(),
    typingTimers: new Map(),
  };

  // Extract and validate user
  const userId = await extractUserFromSocket(socket);
  if (!userId) {
    emitChatError(socket, "UNAUTHORIZED", "Authentication failed");
    return;
  }

  socketData.userId = userId;
  socket.data = socketData as unknown as Socket["data"];

  // =========================================================================
  // chat:join-room
  // =========================================================================
  socket.on(
    "chat:join-room",
    async (payload: unknown, callback?: (error: unknown, result: unknown) => void) => {
      try {
        const parsed = JoinRoomSchema.safeParse(normalizeJoinRoomPayload(payload));
        if (!parsed.success) {
          emitChatError(socket, "VALIDATION_ERROR", "Invalid join room payload");
          callback?.(new Error("VALIDATION_ERROR"), null);
          return;
        }

        const { joinRequestId } = parsed.data;

        // Re-validate participant authorization
        const isAuth = await isParticipant(joinRequestId, userId);
        if (!isAuth) {
          emitChatError(socket, "UNAUTHORIZED", "Not authorized to join this room");
          callback?.(new Error("UNAUTHORIZED"), null);
          return;
        }

        // Join room
        socket.join(`chat:${joinRequestId}`);
        (socket.data as SocketData).joinedRooms.add(joinRequestId);

        const becameOnline = addPresence(joinRequestId, userId);

        // Fetch and emit history
        const messages = await db.chatMessage.findMany({
          where: { joinRequestId },
          orderBy: { createdAt: "desc" },
          take: 50,
        });

        io.to(socket.id).emit("chat:history", {
          joinRequestId,
          messages: messages.reverse().map(serializeMessage),
        });

        if (becameOnline) {
          io.to(`chat:${joinRequestId}`).emit("chat:presence", {
            joinRequestId,
            userId,
            isOnline: true,
          });
        }

        callback?.(null, { success: true });
      } catch (error) {
        console.error("[Chat] chat:join-room error:", error);
        emitChatError(socket, "SERVER_ERROR", "Internal server error", {
          event: "chat:join-room",
          socketId: socket.id,
        });
        callback?.(error, null);
      }
    },
  );

  // =========================================================================
  // chat:send-message
  // =========================================================================
  socket.on(
    "chat:send-message",
    async (payload: unknown, callback?: (error: unknown, result: unknown) => void) => {
      try {
        const parsed = SendMessagePayloadSchema.safeParse(payload);
        if (!parsed.success) {
          emitChatError(socket, "VALIDATION_ERROR", "Invalid message payload", {
            event: "chat:send-message",
          });
          callback?.(new Error("VALIDATION_ERROR"), null);
          return;
        }

        const { joinRequestId, content, messageType, metadata } = parsed.data;

        // Verify participant
        const isAuth = await isParticipant(joinRequestId, userId);
        if (!isAuth) {
          emitChatError(socket, "UNAUTHORIZED", "Not authorized to send message", {
            event: "chat:send-message",
            joinRequestId,
          });
          callback?.(new Error("UNAUTHORIZED"), null);
          return;
        }

        // Check rate limit
        if (!checkRateLimit(userId, joinRequestId)) {
          emitChatError(socket, "RATE_LIMIT", "Too many messages. Please slow down.", {
            event: "chat:send-message",
            joinRequestId,
          });
          callback?.(new Error("RATE_LIMIT"), null);
          return;
        }

        // Fetch join request to get recipient
        const joinRequest = await db.joinRequest.findUnique({
          where: { id: joinRequestId },
          select: { passengerId: true, ride: { select: { creatorId: true } } },
        });

        if (!joinRequest) {
          emitChatError(socket, "VALIDATION_ERROR", "Join request not found", {
            event: "chat:send-message",
            joinRequestId,
          });
          callback?.(new Error("VALIDATION_ERROR"), null);
          return;
        }

        const recipientId =
          userId === joinRequest.passengerId ? joinRequest.ride.creatorId : joinRequest.passengerId;

        // Sanitize content
        const cleanContent = xss(content, {
          whiteList: {},
          stripIgnoredTag: true,
        });

        // Create message
        const message = await db.chatMessage.create({
          data: {
            joinRequestId,
            senderId: userId,
            recipientId,
            content: cleanContent,
            messageType,
            metadata: metadata as Prisma.InputJsonValue | undefined,
          },
        });

        // Update lastMessageAt on JoinRequest
        await db.joinRequest.update({
          where: { id: joinRequestId },
          data: { lastMessageAt: new Date() },
        });

        const offerStatusUpdate = await updateJoinRequestFromOfferAction({
          joinRequestId,
          messageType,
          metadata: (metadata as Record<string, unknown> | undefined) ?? undefined,
        });

        // Emit to room
        io.to(`chat:${joinRequestId}`).emit("chat:message", {
          message: serializeMessage(message),
        });

        if (offerStatusUpdate) {
          io.to(`chat:${joinRequestId}`).emit("chat:status-update", {
            joinRequestId,
            status: offerStatusUpdate.status,
            finalPrice: offerStatusUpdate.finalPrice,
          });

          if (messageType === "ACCEPT_OFFER") {
            await emitSystemMessageToRoom({
              io,
              joinRequestId,
              senderId: userId,
              recipientId,
              content: `Offer of Rs ${offerStatusUpdate.finalPrice ?? ""} accepted`,
              metadata: {
                offerAmount: offerStatusUpdate.finalPrice,
              },
            });
          }

          if (messageType === "REJECT_OFFER") {
            await emitSystemMessageToRoom({
              io,
              joinRequestId,
              senderId: userId,
              recipientId,
              content: "Offer rejected",
            });
          }
        }

        callback?.(null, { success: true, id: message.id });
      } catch (error) {
        console.error("[Chat] chat:send-message error:", error);
        emitChatError(socket, "SERVER_ERROR", "Failed to send message", {
          event: "chat:send-message",
          socketId: socket.id,
        });
        callback?.(error, null);
      }
    },
  );

  // =========================================================================
  // chat:typing
  // =========================================================================
  socket.on(
    "chat:typing",
    async (payload: unknown, callback?: (error: unknown, result: unknown) => void) => {
      try {
        const parsed = TypingIndicatorSchema.safeParse(payload);
        if (!parsed.success) {
          emitChatError(socket, "VALIDATION_ERROR", "Invalid typing payload", {
            event: "chat:typing",
          });
          callback?.(new Error("VALIDATION_ERROR"), null);
          return;
        }

        const { joinRequestId, isTyping } = parsed.data;

        // Verify participant
        const isAuth = await isParticipant(joinRequestId, userId);
        if (!isAuth) {
          emitChatError(socket, "UNAUTHORIZED", "Not authorized for this room", {
            event: "chat:typing",
            joinRequestId,
          });
          callback?.(new Error("UNAUTHORIZED"), null);
          return;
        }

        const key = `${joinRequestId}:${userId}`;

        if (isTyping) {
          // Clear existing timer
          const existingTimer = (socket.data as SocketData).typingTimers.get(key);
          if (existingTimer) {
            clearTimeout(existingTimer);
          }

          // Set auto-clear timer
          const timer = setTimeout(() => {
            io.to(`chat:${joinRequestId}`).emit("chat:typing-indicator", {
              joinRequestId,
              userId,
              isTyping: false,
            });
            (socket.data as SocketData).typingTimers.delete(key);
          }, TYPING_AUTO_CLEAR_MS);

          (socket.data as SocketData).typingTimers.set(key, timer);

          // Emit typing indicator to room
          io.to(`chat:${joinRequestId}`).emit("chat:typing-indicator", {
            joinRequestId,
            userId,
            isTyping: true,
          });
        } else {
          // Clear timer and emit false
          const existingTimer = (socket.data as SocketData).typingTimers.get(key);
          if (existingTimer) {
            clearTimeout(existingTimer);
            (socket.data as SocketData).typingTimers.delete(key);
          }

          io.to(`chat:${joinRequestId}`).emit("chat:typing-indicator", {
            joinRequestId,
            userId,
            isTyping: false,
          });
        }

        callback?.(null, { success: true });
      } catch (error) {
        console.error("[Chat] chat:typing error:", error);
        emitChatError(socket, "SERVER_ERROR", "Failed to update typing state", {
          event: "chat:typing",
          socketId: socket.id,
        });
        callback?.(error, null);
      }
    },
  );

  // =========================================================================
  // chat:mark-read
  // =========================================================================
  socket.on(
    "chat:mark-read",
    async (payload: unknown, callback?: (error: unknown, result: unknown) => void) => {
      try {
        const parsed = MarkReadSchema.safeParse(payload);
        if (!parsed.success) {
          emitChatError(socket, "VALIDATION_ERROR", "Invalid mark-read payload", {
            event: "chat:mark-read",
          });
          callback?.(new Error("VALIDATION_ERROR"), null);
          return;
        }

        const { joinRequestId, messageIds } = parsed.data;

        // Verify participant
        const isAuth = await isParticipant(joinRequestId, userId);
        if (!isAuth) {
          emitChatError(socket, "UNAUTHORIZED", "Not authorized for this room", {
            event: "chat:mark-read",
            joinRequestId,
          });
          callback?.(new Error("UNAUTHORIZED"), null);
          return;
        }

        // Update only recipient messages to isRead=true
        const result = await db.chatMessage.updateMany({
          where: {
            id: { in: messageIds },
            joinRequestId,
            recipientId: userId,
          },
          data: {
            isRead: true,
            readAt: new Date(),
          },
        });

        // Emit read receipt to sender
        io.to(`chat:${joinRequestId}`).emit("chat:read-receipt", {
          joinRequestId,
          messageIds,
          readBy: userId,
        });

        callback?.(null, { success: true, updated: result.count });
      } catch (error) {
        console.error("[Chat] chat:mark-read error:", error);
        emitChatError(socket, "SERVER_ERROR", "Failed to mark messages as read", {
          event: "chat:mark-read",
          socketId: socket.id,
        });
        callback?.(error, null);
      }
    },
  );

  // =========================================================================
  // chat:leave-room
  // =========================================================================
  socket.on(
    "chat:leave-room",
    async (payload: unknown, callback?: (error: unknown, result: unknown) => void) => {
      try {
        const parsed = JoinRoomSchema.safeParse(normalizeJoinRoomPayload(payload));
        if (!parsed.success) {
          emitChatError(socket, "VALIDATION_ERROR", "Invalid leave-room payload", {
            event: "chat:leave-room",
          });
          callback?.(new Error("VALIDATION_ERROR"), null);
          return;
        }

        const { joinRequestId } = parsed.data;

        // Clear any typing timers for this user in this room
        const keysToDelete: string[] = [];
        (socket.data as SocketData).typingTimers.forEach((timer, key) => {
          if (key.startsWith(`${joinRequestId}:`)) {
            clearTimeout(timer);
            keysToDelete.push(key);
          }
        });
        keysToDelete.forEach((key) => {
          (socket.data as SocketData).typingTimers.delete(key);
        });

        // Update presence map - remove user from room
        const becameOffline = removePresence(joinRequestId, userId);

        // Leave room
        socket.leave(`chat:${joinRequestId}`);
        (socket.data as SocketData).joinedRooms.delete(joinRequestId);

        // Emit offline presence
        if (becameOffline) {
          io.to(`chat:${joinRequestId}`).emit("chat:presence", {
            joinRequestId,
            userId,
            isOnline: false,
          });
        }

        callback?.(null, { success: true });
      } catch (error) {
        console.error("[Chat] chat:leave-room error:", error);
        emitChatError(socket, "SERVER_ERROR", "Failed to leave room", {
          event: "chat:leave-room",
          socketId: socket.id,
        });
        callback?.(error, null);
      }
    },
  );

  // =========================================================================
  // Disconnect cleanup
  // =========================================================================
  socket.on("disconnect", () => {
    // Clear all typing timers
    (socket.data as SocketData).typingTimers.forEach((timer) => {
      clearTimeout(timer);
    });
    (socket.data as SocketData).typingTimers.clear();

    // Emit offline presence only when the user's last socket leaves a room.
    (socket.data as SocketData).joinedRooms.forEach((joinRequestId) => {
      const becameOffline = removePresence(joinRequestId, userId);
      if (becameOffline) {
        io.to(`chat:${joinRequestId}`).emit("chat:presence", {
          joinRequestId,
          userId,
          isOnline: false,
        });
      }
    });
    (socket.data as SocketData).joinedRooms.clear();
  });
}
