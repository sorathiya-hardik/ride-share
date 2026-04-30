/**
 * ChatMessageBubble Component
 *
 * Renders individual chat messages with special handling for:
 * - TEXT: Standard text bubble
 * - SYSTEM: Centered, muted system message
 * - COUNTER_OFFER / ACCEPT_OFFER / REJECT_OFFER: Special offer cards
 *
 * Styling: Banani design tokens (blue for own, white for other)
 */

"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ChatMessage } from "@/types/domain";

interface ChatMessageBubbleProps {
  message: ChatMessage;
  currentUserId: string;
  onOfferAction?: (action: "accept" | "reject", amount?: number) => void;
}

export function ChatMessageBubble({
  message,
  currentUserId,
  onOfferAction,
}: ChatMessageBubbleProps) {
  const isOwn = message.senderId === currentUserId;
  const createdTime = new Date(message.createdAt).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  // Day separator
  if (message.messageType === "SYSTEM" && message.content.includes("—")) {
    return (
      <div className="flex justify-center my-4">
        <span className="text-xs text-gray-400 bg-white px-3 py-1 rounded-full">
          {message.content}
        </span>
      </div>
    );
  }

  // System message
  if (message.messageType === "SYSTEM") {
    return (
      <div className="flex justify-center my-2">
        <div className="text-sm text-gray-500 italic text-center max-w-xs">{message.content}</div>
      </div>
    );
  }

  // Counter-offer card
  if (message.messageType === "COUNTER_OFFER") {
    const amount = message.metadata?.offerAmount as number | undefined;
    return (
      <div className={cn("flex my-2", isOwn ? "justify-end" : "justify-start")}>
        <div
          className={cn(
            "rounded-lg p-4 max-w-xs",
            isOwn ? "bg-blue-50 border border-blue-200" : "bg-gray-50 border border-gray-200",
          )}
        >
          <p className="text-xs font-semibold text-gray-600 mb-2">
            {isOwn ? "Your Counter-Offer" : "Counter-Offer"}
          </p>
          <p className="text-2xl font-bold text-blue-600 mb-3">₹{amount || "—"}</p>
          {!isOwn && (
            <div className="flex gap-2">
              <Button
                size="sm"
                className="bg-green-600 hover:bg-green-700"
                onClick={() => onOfferAction?.("accept", amount)}
                aria-label={`Accept counter offer of ₹${amount ?? 0}`}
              >
                Accept
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onOfferAction?.("reject")}
                aria-label="Reject counter offer"
              >
                Reject
              </Button>
            </div>
          )}
          <p className="text-xs text-gray-400 mt-2">{createdTime}</p>
        </div>
      </div>
    );
  }

  // Accept offer card
  if (message.messageType === "ACCEPT_OFFER") {
    const amount = message.metadata?.offerAmount as number | undefined;
    return (
      <div className={cn("flex my-2", isOwn ? "justify-end" : "justify-start")}>
        <div
          className={cn(
            "rounded-lg p-4 max-w-xs",
            isOwn ? "bg-green-50 border border-green-200" : "bg-green-50 border border-green-200",
          )}
        >
          <p className="text-sm font-semibold text-green-700">✓ Offer Accepted</p>
          <p className="text-lg font-bold text-green-600 mt-1">₹{amount || "—"}</p>
          <p className="text-xs text-gray-400 mt-2">{createdTime}</p>
        </div>
      </div>
    );
  }

  // Reject offer card
  if (message.messageType === "REJECT_OFFER") {
    return (
      <div className={cn("flex my-2", isOwn ? "justify-end" : "justify-start")}>
        <div
          className={cn(
            "rounded-lg p-4 max-w-xs",
            isOwn ? "bg-red-50 border border-red-200" : "bg-red-50 border border-red-200",
          )}
        >
          <p className="text-sm font-semibold text-red-700">✗ Offer Rejected</p>
          <p className="text-xs text-gray-400 mt-2">{createdTime}</p>
        </div>
      </div>
    );
  }

  // Regular text message
  return (
    <div className={cn("flex my-2", isOwn ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "rounded-lg px-4 py-2 max-w-xs wrap-break-word",
          isOwn
            ? "bg-blue-600 text-white rounded-br-none"
            : "bg-white text-gray-900 border border-gray-200 rounded-bl-none",
        )}
      >
        <p className="text-sm">{message.content}</p>
        <div className="flex items-center gap-2 mt-1 justify-end">
          <span className={cn("text-xs", isOwn ? "text-blue-100" : "text-gray-400")}>
            {createdTime}
          </span>
          {isOwn && message.isRead && (
            <Badge variant="secondary" className="text-xs h-4 px-1 bg-blue-400 text-white">
              ✓✓
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}
