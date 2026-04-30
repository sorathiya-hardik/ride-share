/**
 * TypingIndicator Component
 *
 * Shows animated "{name} is typing..." text with fade in/out transition
 */

"use client";

import React from "react";

interface TypingIndicatorProps {
  isVisible: boolean;
  senderName?: string;
}

export function TypingIndicator({ isVisible, senderName = "Someone" }: TypingIndicatorProps) {
  if (!isVisible) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 text-sm text-gray-500 italic py-2">
      <div className="flex gap-1">
        <span
          className="inline-block w-2 h-2 bg-gray-400 rounded-full animate-bounce"
          style={{ animationDelay: "0ms" }}
        />
        <span
          className="inline-block w-2 h-2 bg-gray-400 rounded-full animate-bounce"
          style={{ animationDelay: "150ms" }}
        />
        <span
          className="inline-block w-2 h-2 bg-gray-400 rounded-full animate-bounce"
          style={{ animationDelay: "300ms" }}
        />
      </div>
      <span>{senderName} is typing...</span>
    </div>
  );
}
