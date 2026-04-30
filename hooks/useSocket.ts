"use client";

import { useEffect } from "react";
import { getSocket } from "@/lib/socket";
import { useNotificationStore } from "@/stores/useNotificationStore";

export function useSocket(userId: string | undefined) {
  useEffect(() => {
    if (!userId) return;

    const socket = getSocket();
    socket.connect();
    // Server derives userId from the JWT in the handshake — no argument needed.
    socket.emit("auth:join");

    // Access actions via getState() so the effect never re-runs due to a
    // Zustand selector returning a new function reference after state updates.
    socket.on("request:new", (data) => {
      useNotificationStore.getState().addNotification(data);
    });

    socket.on("request:updated", (data) => {
      useNotificationStore.getState().addNotification(data);
    });

    socket.on("ride:updated", (data) => {
      useNotificationStore.getState().addNotification(data);
    });

    socket.on("wallet:update", (data) => {
      useNotificationStore.getState().addNotification(data);
    });

    return () => {
      socket.off("request:new");
      socket.off("request:updated");
      socket.off("ride:updated");
      socket.off("wallet:update");
      socket.disconnect();
    };
  }, [userId]); // userId is the only truly external value this effect depends on
}
