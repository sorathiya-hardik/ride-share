"use client";

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { AuthUser } from "@/types/domain";

interface AuthState {
  user: AuthUser | null;
  walletBalance: number;
  setUser: (user: AuthUser) => void;
  setWalletBalance: (balance: number) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    (set) => ({
      user: null,
      walletBalance: 0,
      setUser: (user) => set({ user }, false, "setUser"),
      setWalletBalance: (balance) => set({ walletBalance: balance }, false, "setWalletBalance"),
      clearUser: () => set({ user: null, walletBalance: 0 }, false, "clearUser"),
    }),
    { name: "AuthStore" },
  ),
);

// Selectors
export const useUser = () => useAuthStore((s) => s.user);
export const useWalletBalance = () => useAuthStore((s) => s.walletBalance);
