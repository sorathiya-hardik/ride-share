"use client";

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { RideListItem, RideFilters } from "@/types/domain";

export type { RideListItem, RideFilters };

interface RideState {
  rides: RideListItem[];
  activeRide: RideListItem | null;
  filters: RideFilters;
  setRides: (rides: RideListItem[]) => void;
  setActiveRide: (ride: RideListItem | null) => void;
  setFilters: (filters: RideFilters) => void;
  clearFilters: () => void;
}

export const useRideStore = create<RideState>()(
  devtools(
    (set) => ({
      rides: [],
      activeRide: null,
      filters: {},
      setRides: (rides) => set({ rides }, false, "setRides"),
      setActiveRide: (ride) => set({ activeRide: ride }, false, "setActiveRide"),
      setFilters: (filters) => set({ filters }, false, "setFilters"),
      clearFilters: () => set({ filters: {} }, false, "clearFilters"),
    }),
    { name: "RideStore" },
  ),
);

// Selectors
export const useRides = () => useRideStore((s) => s.rides);
export const useActiveRide = () => useRideStore((s) => s.activeRide);
export const useRideFilters = () => useRideStore((s) => s.filters);
