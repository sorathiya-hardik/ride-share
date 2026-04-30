/**
 * Zustand Chat Store
 *
 * Client-only state for:
 * - Unread message counts per join request
 * - Active chat room ID (for preventing unread increment when panel is open)
 *
 * Strategy: Selectors required to prevent unnecessary re-renders
 */

"use client";

import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface ChatStoreState {
  // unreadCounts[joinRequestId] = count
  unreadCounts: Record<string, number>;
  activeRoomId: string | null;

  // Actions
  incrementUnread: (joinRequestId: string) => void;
  decrementUnread: (joinRequestId: string) => void;
  clearUnread: (joinRequestId: string) => void;
  setActiveRoom: (joinRequestId: string | null) => void;
}

export const useChatStore = create<ChatStoreState>()(
  devtools(
    (set) => ({
      unreadCounts: {},
      activeRoomId: null,

      incrementUnread: (joinRequestId: string) =>
        set((state) => ({
          unreadCounts: {
            ...state.unreadCounts,
            [joinRequestId]: (state.unreadCounts[joinRequestId] || 0) + 1,
          },
        })),

      decrementUnread: (joinRequestId: string) =>
        set((state) => ({
          unreadCounts: {
            ...state.unreadCounts,
            [joinRequestId]: Math.max(0, (state.unreadCounts[joinRequestId] || 1) - 1),
          },
        })),

      clearUnread: (joinRequestId: string) =>
        set((state) => ({
          unreadCounts: {
            ...state.unreadCounts,
            [joinRequestId]: 0,
          },
        })),

      setActiveRoom: (joinRequestId: string | null) =>
        set(() => ({
          activeRoomId: joinRequestId,
        })),
    }),
    { name: "ChatStore" },
  ),
);

// Selectors to prevent unnecessary re-renders
export const selectUnreadCount = (joinRequestId: string) => (state: ChatStoreState) =>
  state.unreadCounts[joinRequestId] || 0;

export const selectActiveRoomId = (state: ChatStoreState) => state.activeRoomId;
