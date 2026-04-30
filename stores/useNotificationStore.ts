"use client";

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { AppNotification } from "@/types/domain";

export type { AppNotification };

interface NotificationState {
  notifications: AppNotification[];
  addNotification: (notification: AppNotification) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  setNotifications: (notifications: AppNotification[]) => void;
  clearAll: () => void;
}

export const useNotificationStore = create<NotificationState>()(
  devtools(
    (set) => ({
      notifications: [],
      addNotification: (notification) =>
        set(
          (state) => ({
            notifications: [notification, ...state.notifications],
          }),
          false,
          "addNotification",
        ),
      markRead: (id) =>
        set(
          (state) => ({
            notifications: state.notifications.map((n) =>
              n.id === id ? { ...n, isRead: true } : n,
            ),
          }),
          false,
          "markRead",
        ),
      markAllRead: () =>
        set(
          (state) => ({
            notifications: state.notifications.map((n) => ({
              ...n,
              isRead: true,
            })),
          }),
          false,
          "markAllRead",
        ),
      setNotifications: (notifications) => set({ notifications }, false, "setNotifications"),
      clearAll: () => set({ notifications: [] }, false, "clearAll"),
    }),
    { name: "NotificationStore" },
  ),
);

// Selectors
export const useNotifications = () => useNotificationStore((s) => s.notifications);
export const useUnreadCount = () =>
  useNotificationStore((s) => s.notifications.filter((n) => !n.isRead).length);
