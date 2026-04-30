"use client";

import { useState } from "react";
import {
  MapPinIcon,
  NavigationIcon,
  CalendarIcon,
  BikeIcon,
  StarIcon,
  AlertCircleIcon,
  ClockIcon,
} from "@/components/icons";
import { useRouter } from "next/navigation";
import NegotiationModal from "@/components/shared/NegotiationModal";

export interface RideData {
  id: string;
  creatorId: string;
  creatorName: string;
  origin: string;
  destination: string;
  departAt: string;
  availableSeats: number;
  pricePerSeat: number;
  platformFee: number;
}

interface FindRideClientProps {
  rides: RideData[];
  defaultOrigin: string;
  defaultDestination: string;
  defaultDate: string;
  currentUserId: string;
}

export function FindRideClient({
  rides,
  defaultOrigin,
  defaultDestination,
  defaultDate,
  currentUserId,
}: FindRideClientProps) {
  const router = useRouter();
  const [origin, setOrigin] = useState(defaultOrigin);
  const [destination, setDestination] = useState(defaultDestination);
  const [date, setDate] = useState(defaultDate);
  const [selectedRide, setSelectedRide] = useState<{
    id: string;
    price: number;
  } | null>(null);

  function handleSearch() {
    const params = new URLSearchParams();
    if (origin) params.set("origin", origin);
    if (destination) params.set("destination", destination);
    if (date) params.set("date", date);
    router.push(`/find-ride${params.toString() ? `?${params}` : ""}`);
  }

  function formatDateTime(dateStr: string) {
    const date = new Date(dateStr);
    const today = new Date();

    if (date.toDateString() === today.toDateString()) {
      return {
        date: "Today",
        time: date.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
    }

    return {
      date: date.toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
      }),
      time: date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  }

  return (
    <>
      <div className="w-full" style={{ gap: "24px" }}>
        {/* Search & Filter Bar */}
        <div
          className="bg-white rounded-xl border border-[#E5E7EB] flex items-center"
          style={{
            padding: "16px",
            gap: "16px",
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
            flexWrap: "wrap",
          }}
        >
          <div
            className="flex items-center flex-1 bg-[#F3F4F6] rounded-lg border border-transparent focus-within:border-[#2563EB] focus-within:bg-white"
            style={{ padding: "12px 16px", gap: "12px", minWidth: "200px" }}
          >
            <MapPinIcon className="w-5 h-5 text-[#6B7280]" />
            <input
              type="text"
              placeholder="Leaving from..."
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="border-0 bg-transparent outline-none text-[14px] text-[#111827] w-full font-inherit placeholder:text-[#6B7280]"
            />
          </div>
          <div
            className="flex items-center flex-1 bg-[#F3F4F6] rounded-lg border border-transparent focus-within:border-[#2563EB] focus-within:bg-white"
            style={{ padding: "12px 16px", gap: "12px", minWidth: "200px" }}
          >
            <NavigationIcon className="w-5 h-5 text-[#6B7280]" />
            <input
              type="text"
              placeholder="Going to..."
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="border-0 bg-transparent outline-none text-[14px] text-[#111827] w-full font-inherit placeholder:text-[#6B7280]"
            />
          </div>
          <div
            className="flex items-center flex-1 bg-[#F3F4F6] rounded-lg border border-transparent focus-within:border-[#2563EB] focus-within:bg-white"
            style={{ padding: "12px 16px", gap: "12px", minWidth: "150px" }}
          >
            <CalendarIcon className="w-5 h-5 text-[#6B7280]" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border-0 bg-transparent outline-none text-[14px] text-[#111827] w-full font-inherit placeholder:text-[#6B7280]"
            />
          </div>
          <button
            onClick={handleSearch}
            className="bg-[#2563EB] text-white rounded-lg font-medium text-[15px] cursor-pointer whitespace-nowrap flex items-center border-0 hover:bg-[#1D4ED8] transition-colors"
            style={{ padding: "12px 32px", gap: "8px" }}
          >
            Search Rides
          </button>
        </div>

        {/* Rides Grid */}
        {rides.length === 0 ? (
          <div className="text-center py-20 text-[#6B7280]">
            No rides found. Try adjusting your filters.
          </div>
        ) : (
          <div
            className="grid"
            style={{
              gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
              gap: "24px",
              marginTop: "24px",
            }}
          >
            {rides.map((ride) => {
              const { date: departDate, time: departTime } = formatDateTime(ride.departAt);
              const isCreator = currentUserId === ride.creatorId;
              const isFull = ride.availableSeats === 0;

              return (
                <div
                  key={ride.id}
                  className="bg-white border border-[#E5E7EB] rounded-xl flex flex-col hover:shadow-md transition-shadow"
                  style={{
                    padding: "24px",
                    gap: "20px",
                    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.02)",
                  }}
                >
                  {/* Rider Info */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center" style={{ gap: "12px" }}>
                      <div
                        className="rounded-full bg-[#2563EB] flex items-center justify-center text-white text-lg font-semibold"
                        style={{ width: "44px", height: "44px" }}
                      >
                        {ride.creatorName.charAt(0)}
                      </div>
                      <div className="flex flex-col" style={{ gap: "2px" }}>
                        <h4 className="text-[16px] font-semibold text-[#111827] m-0">
                          {ride.creatorName}
                        </h4>
                        <div
                          className="flex items-center text-[13px] text-[#6B7280] font-medium"
                          style={{ gap: "4px" }}
                        >
                          <StarIcon className="w-3.5 h-3.5 text-[#F59E0B]" />
                          New Rider
                        </div>
                      </div>
                    </div>
                    <div
                      className="flex items-center bg-[#F3F4F6] text-[#6B7280] rounded text-[12px] font-medium"
                      style={{ padding: "4px 8px", gap: "6px" }}
                    >
                      <BikeIcon className="w-3.5 h-3.5" />
                      Bike
                    </div>
                  </div>

                  {/* Route Display */}
                  <div
                    className="flex flex-col relative"
                    style={{ gap: "16px", paddingLeft: "12px" }}
                  >
                    {/* Route line */}
                    <div
                      className="absolute bg-transparent"
                      style={{
                        left: "18px",
                        top: "20px",
                        bottom: "20px",
                        width: "2px",
                        borderLeft: "2px dashed #E5E7EB",
                      }}
                    />

                    {/* Origin */}
                    <div className="flex items-start relative z-10" style={{ gap: "16px" }}>
                      <div
                        className="bg-white rounded-full"
                        style={{
                          width: "14px",
                          height: "14px",
                          border: "3px solid #2563EB",
                          marginTop: "4px",
                        }}
                      />
                      <div className="flex flex-col" style={{ gap: "4px" }}>
                        <span className="text-[15px] font-medium text-[#111827]">
                          {ride.origin}
                        </span>
                        <span className="text-[13px] text-[#6B7280]">
                          {departTime} • {departDate}
                        </span>
                      </div>
                    </div>

                    {/* Destination */}
                    <div className="flex items-start relative z-10" style={{ gap: "16px" }}>
                      <div
                        className="bg-white rounded-full"
                        style={{
                          width: "14px",
                          height: "14px",
                          border: "3px solid #10B981",
                          marginTop: "4px",
                        }}
                      />
                      <div className="flex flex-col" style={{ gap: "4px" }}>
                        <span className="text-[15px] font-medium text-[#111827]">
                          {ride.destination}
                        </span>
                        <span className="text-[13px] text-[#6B7280]">Estimated</span>
                      </div>
                    </div>
                  </div>

                  {/* Badges */}
                  <div
                    className="flex flex-wrap border-t border-b border-[#E5E7EB]"
                    style={{ gap: "8px", padding: "12px 0" }}
                  >
                    {ride.availableSeats === 1 && (
                      <span
                        className="inline-flex items-center bg-[#FFFBEB] text-[#D97706] rounded-full text-[12px] font-semibold whitespace-nowrap"
                        style={{ gap: "6px", padding: "6px 12px" }}
                      >
                        <AlertCircleIcon className="w-3.5 h-3.5" />
                        Only 1 seat available
                      </span>
                    )}
                    <span
                      className="inline-flex items-center bg-[#EFF6FF] text-[#1E3A8A] rounded-full text-[12px] font-semibold whitespace-nowrap"
                      style={{ gap: "6px", padding: "6px 12px" }}
                    >
                      <ClockIcon className="w-3.5 h-3.5" />
                      First Come First Serve
                    </span>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between mt-1">
                    <div className="flex flex-col" style={{ gap: "4px" }}>
                      <span className="text-[22px] font-bold text-[#111827] leading-none">
                        ₹{ride.pricePerSeat}
                      </span>
                      <span className="text-[12px] text-[#6B7280]">
                        Includes ₹{ride.platformFee} platform fee
                      </span>
                    </div>
                    <button
                      disabled={isCreator || isFull}
                      className={`rounded-lg font-semibold text-[14px] cursor-pointer border-0 transition-opacity ${
                        isCreator || isFull
                          ? "bg-[#F3F4F6] text-[#6B7280] cursor-not-allowed"
                          : "bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                      }`}
                      style={{ padding: "12px 24px" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isCreator && !isFull) {
                          setSelectedRide({
                            id: ride.id,
                            price: ride.pricePerSeat,
                          });
                        }
                      }}
                    >
                      {isCreator ? "Your Ride" : isFull ? "Full" : "Request Ride"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Negotiation Modal */}
      {selectedRide && (
        <NegotiationModal
          open={!!selectedRide}
          onClose={() => setSelectedRide(null)}
          rideId={selectedRide.id}
          listedPrice={selectedRide.price}
        />
      )}
    </>
  );
}

export default FindRideClient;
