"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/useAuthStore";
import { useNotificationStore } from "@/stores/useNotificationStore";

interface Props {
  userId: string;
  userName: string;
  userEmail?: string | null;
  walletBalance: number;
  notifications: {
    id: string;
    type: string;
    message: string;
    isRead: boolean;
    createdAt: string;
    relatedRideId?: string | null;
    relatedRequestId?: string | null;
  }[];
}

export default function SessionHydrator({
  userId,
  userName,
  userEmail,
  walletBalance,
  notifications,
}: Props) {
  useEffect(() => {
    useAuthStore.getState().setUser({ id: userId, name: userName, email: userEmail });
    useAuthStore.getState().setWalletBalance(walletBalance);
    useNotificationStore.getState().setNotifications(notifications);
  }, [userId, userName, userEmail, walletBalance, notifications]);

  return null;
}
