/**
 * ChatPanel Component
 *
 * Main chat UI that integrates with useChat hook and displays:
 * - Message history (scrollable thread)
 * - Real-time incoming messages
 * - Typing indicator
 * - Online status dot
 * - Price negotiation summary
 * - Message input with send button
 * - Counter-offer/Accept/Reject action buttons
 *
 * Props: joinRequestId, sender (User), recipient (User), prices (original/counter/current)
 */

"use client";

import React, { useEffect, useRef, useState } from "react";
import { useChat } from "@/hooks/useChat";
import { useChatStore } from "@/stores/useChatStore";
import { ChatMessageBubble } from "@/components/shared/ChatMessageBubble";
import { TypingIndicator } from "@/components/shared/TypingIndicator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface ChatPanelProps {
  joinRequestId: string;
  currentUserId: string;
  currentUserName: string;
  recipientName: string;
  originalPrice: number;
  currentPrice?: number;
  counterPrice?: number;
  onOfferAccepted?: (price: number) => void;
  onOfferRejected?: () => void;
}

export function ChatPanel({
  joinRequestId,
  currentUserId,
  currentUserName: _currentUserName,
  recipientName,
  originalPrice,
  currentPrice,
  counterPrice,
  onOfferAccepted,
  onOfferRejected,
}: ChatPanelProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [messageInput, setMessageInput] = useState("");
  const [isOfferingPrice, setIsOfferingPrice] = useState(false);
  const [offerAmount, setOfferAmount] = useState<string>(currentPrice?.toString() || "");

  const setActiveRoom = useChatStore((state) => state.setActiveRoom);
  const clearUnread = useChatStore((state) => state.clearUnread);

  const {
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
  } = useChat({
    joinRequestId,
    currentUserId,
    onMessageReceived: (msg) => {
      // Mark unread messages as read when received (if panel is active)
      if (msg.recipientId === currentUserId && !msg.isRead) {
        setTimeout(() => {
          markAsRead([msg.id]);
        }, 1000);
      }
    },
    onOfferAccepted: (price) => {
      onOfferAccepted?.(price);
    },
    onOfferRejected: () => {
      onOfferRejected?.();
    },
  });

  const latestIncomingCounterOffer = [...messages]
    .reverse()
    .find((msg) => msg.messageType === "COUNTER_OFFER" && msg.senderId !== currentUserId);
  const latestIncomingOfferAmount = Number(latestIncomingCounterOffer?.metadata?.offerAmount ?? 0);
  const canRespondToIncomingCounterOffer =
    !!latestIncomingCounterOffer && latestIncomingOfferAmount > 0;

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Mark active room on mount
  useEffect(() => {
    setActiveRoom(joinRequestId);
    return () => {
      setActiveRoom(null);
    };
  }, [joinRequestId, setActiveRoom]);

  // Mark unread messages as read when panel opens
  useEffect(() => {
    const unreadMessageIds = messages
      .filter((msg) => msg.recipientId === currentUserId && !msg.isRead)
      .map((msg) => msg.id);

    if (unreadMessageIds.length > 0) {
      markAsRead(unreadMessageIds);
      clearUnread(joinRequestId);
    }
  }, [joinRequestId, currentUserId, messages, markAsRead, clearUnread]);

  // Handle typing indicator
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setMessageInput(value);

    // Throttle typing indicator (already handled in hook)
    if (value.length > 0) {
      sendTypingIndicator(true);
    }
  };

  // Send message
  const handleSendMessage = () => {
    if (messageInput.trim().length === 0) {
      return;
    }

    sendMessage(messageInput.trim(), "TEXT");
    setMessageInput("");
    sendTypingIndicator(false);
  };

  // Send counter-offer
  const handleCounterOffer = () => {
    if (!offerAmount || isNaN(Number(offerAmount))) {
      return;
    }

    sendMessage(`Counter-offer: ₹${offerAmount}`, "COUNTER_OFFER", {
      offerAmount: Number(offerAmount),
    });

    setIsOfferingPrice(false);
  };

  // Accept offer
  const handleAcceptOffer = (amount?: number) => {
    const acceptPrice = amount || counterPrice || currentPrice || originalPrice;
    sendMessage(`Accept ₹${acceptPrice}`, "ACCEPT_OFFER", {
      offerAmount: acceptPrice,
    });
  };

  // Reject offer
  const handleRejectOffer = () => {
    sendMessage("Reject offer", "REJECT_OFFER");
  };

  if (isLoading) {
    return (
      <Card className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full mx-auto mb-2" />
          <p className="text-sm text-gray-500">Loading chat...</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{recipientName}</h3>
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    "w-2 h-2 rounded-full",
                    isOtherUserOnline ? "bg-green-500" : "bg-gray-300",
                  )}
                />
                <span className="text-xs text-gray-600">
                  {isOtherUserOnline ? "Online" : "Offline"}
                </span>
              </div>
            </div>
          </div>
          {!isConnected && (
            <div className="text-xs bg-yellow-50 text-yellow-700 px-2 py-1 rounded">
              Reconnecting...
            </div>
          )}
        </div>
      </div>

      {/* Price Summary */}
      <div className="border-b border-gray-200 p-4 bg-gray-50">
        <div className="grid grid-cols-3 gap-3 text-center text-sm">
          <div>
            <p className="text-xs text-gray-600">Original</p>
            <p className="font-semibold text-gray-900">₹{originalPrice}</p>
          </div>
          {currentPrice && currentPrice !== originalPrice && (
            <div>
              <p className="text-xs text-gray-600">Current</p>
              <p className="font-semibold text-blue-600">₹{currentPrice}</p>
            </div>
          )}
          {counterPrice && (
            <div>
              <p className="text-xs text-gray-600">Counter</p>
              <p className="font-semibold text-orange-600">₹{counterPrice}</p>
            </div>
          )}
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-2"
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
      >
        {hasMore && (
          <button
            onClick={() => {
              // Save current scroll position
              if (scrollContainerRef.current) {
                const prevScrollHeight = scrollContainerRef.current.scrollHeight;

                // Load older messages (increment page)
                loadMoreMessages(currentPage + 1);

                // Restore scroll position after rendering
                setTimeout(() => {
                  if (scrollContainerRef.current) {
                    const newScrollHeight = scrollContainerRef.current.scrollHeight;
                    const heightDiff = newScrollHeight - prevScrollHeight;
                    scrollContainerRef.current.scrollTop += heightDiff;
                  }
                }, 0);
              }
            }}
            className="w-full py-2 text-xs text-blue-600 hover:text-blue-700 font-medium text-center"
            disabled={isLoading}
          >
            {isLoading ? "Loading..." : "Load earlier messages"}
          </button>
        )}

        {messages.length === 0 && !isLoading && (
          <div className="flex items-center justify-center h-48 text-center">
            <div>
              <p className="text-gray-500 text-sm">No messages yet. Start the conversation!</p>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <ChatMessageBubble
            key={msg.id}
            message={msg}
            currentUserId={currentUserId}
            onOfferAction={(action, amount) => {
              if (action === "accept") {
                handleAcceptOffer(amount);
              } else {
                handleRejectOffer();
              }
            }}
          />
        ))}

        <TypingIndicator isVisible={isTyping} senderName={recipientName} />
        <div ref={messagesEndRef} />
      </div>

      <Separator />

      {/* Counter-Offer Input */}
      {isOfferingPrice && (
        <div className="border-b border-gray-200 p-4 bg-blue-50">
          <label className="block text-xs font-semibold text-gray-700 mb-2">
            Counter-Offer Amount
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-2.5 text-gray-600 font-medium">₹</span>
              <Input
                type="number"
                value={offerAmount}
                onChange={(e) => setOfferAmount(e.target.value)}
                placeholder="Enter amount"
                className="pl-7"
                min={1}
              />
            </div>
            <Button
              size="sm"
              onClick={handleCounterOffer}
              disabled={!offerAmount || isNaN(Number(offerAmount))}
            >
              Send
            </Button>
            <Button size="sm" variant="outline" onClick={() => setIsOfferingPrice(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {!isOfferingPrice && (
        <div className="border-b border-gray-200 p-3 bg-gray-50 flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsOfferingPrice(true)}
            className="text-xs"
            aria-label="Create counter offer"
          >
            Counter-Offer
          </Button>
          {canRespondToIncomingCounterOffer && (
            <>
              <Button
                size="sm"
                className="text-xs bg-green-600 hover:bg-green-700"
                onClick={() => handleAcceptOffer(latestIncomingOfferAmount)}
                aria-label={`Accept offer of ₹${latestIncomingOfferAmount}`}
              >
                Accept ₹{latestIncomingOfferAmount}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="text-xs"
                onClick={handleRejectOffer}
                aria-label="Reject current offer"
              >
                Reject
              </Button>
            </>
          )}
        </div>
      )}

      {/* Message Input */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex gap-2">
          <Input
            placeholder="Type a message (max 1000 chars)..."
            value={messageInput}
            onChange={handleInputChange}
            onKeyPress={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            maxLength={1000}
            disabled={!isConnected}
            className="flex-1"
            aria-label="Type your message"
          />
          <Button
            onClick={handleSendMessage}
            disabled={messageInput.trim().length === 0 || !isConnected}
            aria-label="Send message"
          >
            Send
          </Button>
        </div>

        {!isConnected && <p className="text-xs text-gray-500 mt-2">Waiting for connection...</p>}

        <p className="text-xs text-gray-400 mt-2 text-right">{messageInput.length}/1000</p>
      </div>
    </Card>
  );
}
