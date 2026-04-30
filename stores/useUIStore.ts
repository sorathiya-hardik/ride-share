"use client";

import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface UIState {
  sidebarOpen: boolean;
  socketConnected: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setSocketConnected: (connected: boolean) => void;
}

export const useUIStore = create<UIState>()(
  devtools(
    (set) => ({
      sidebarOpen: false,
      socketConnected: false,
      setSidebarOpen: (open) => set({ sidebarOpen: open }, false, "setSidebarOpen"),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen }), false, "toggleSidebar"),
      setSocketConnected: (connected) =>
        set({ socketConnected: connected }, false, "setSocketConnected"),
    }),
    { name: "UIStore" },
  ),
);

// Selectors
export const useSidebarOpen = () => useUIStore((s) => s.sidebarOpen);
export const useSocketConnected = () => useUIStore((s) => s.socketConnected);
