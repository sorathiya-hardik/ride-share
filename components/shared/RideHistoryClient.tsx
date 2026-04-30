"use client";

import { useState } from "react";
import { ClockIcon, UserIcon } from "@/components/icons";

type RideCardData = {
  id: string;
  date: string;
  departTime: string;
  origin: string;
  destination: string;
  status: "completed" | "created" | "joined" | "rejected";
  partnerName?: string;
  partnerRole: "Co-rider" | "Rider";
  price: number;
  hasPartner: boolean;
};

type TabType = "all" | "completed" | "created" | "joined" | "rejected";

interface RideHistoryClientProps {
  rides: RideCardData[];
}

export function RideHistoryClient({ rides }: RideHistoryClientProps) {
  const [activeTab, setActiveTab] = useState<TabType>("all");

  const filteredRides = rides.filter((ride) => {
    if (activeTab === "all") return true;
    return ride.status === activeTab;
  });

  return (
    <div className="w-full max-w-full">
      {/* Tabs */}
      <div className="flex gap-8 border-b border-[#E5E7EB] mb-8 overflow-x-auto scrollbar-hide">
        <button
          onClick={() => setActiveTab("all")}
          className={`tab-item ${activeTab === "all" ? "active" : ""}`}
        >
          All Rides
        </button>
        <button
          onClick={() => setActiveTab("completed")}
          className={`tab-item ${activeTab === "completed" ? "active" : ""}`}
        >
          Completed
        </button>
        <button
          onClick={() => setActiveTab("created")}
          className={`tab-item ${activeTab === "created" ? "active" : ""}`}
        >
          Created
        </button>
        <button
          onClick={() => setActiveTab("joined")}
          className={`tab-item ${activeTab === "joined" ? "active" : ""}`}
        >
          Joined
        </button>
        <button
          onClick={() => setActiveTab("rejected")}
          className={`tab-item ${activeTab === "rejected" ? "active" : ""}`}
        >
          Rejected
        </button>
      </div>

      {/* Rides Grid */}
      {filteredRides.length === 0 ? (
        <div className="text-center py-16 text-[#6B7280]">No rides found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRides.map((ride) => (
            <div
              key={ride.id}
              className="ride-card bg-white border border-[#E5E7EB] rounded-xl p-6 flex flex-col gap-5 cursor-pointer hover:shadow-md transition-shadow"
              style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}
            >
              {/* Card Header */}
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-[#6B7280]">{ride.date}</span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    ride.status === "completed"
                      ? "bg-[#D1FAE5] text-[#065F46]"
                      : ride.status === "rejected"
                        ? "bg-[#FEE2E2] text-[#991B1B]"
                        : ride.status === "created"
                          ? "bg-[#FEF3C7] text-[#92400E]"
                          : "bg-[#DBEAFE] text-[#1E40AF]"
                  }`}
                >
                  {ride.status.charAt(0).toUpperCase() + ride.status.slice(1)}
                </span>
              </div>

              {/* Route Info with Timeline */}
              <div className="relative pl-7 flex flex-col gap-5">
                {/* Timeline Line */}
                <div className="absolute left-1.5 top-2 bottom-2 w-0.5 bg-[#E5E7EB]" />

                {/* Origin */}
                <div className="relative flex flex-col gap-1">
                  <div className="absolute -left-7 top-0.5 w-3.5 h-3.5 rounded-full border-[3px] border-[#2563EB] bg-white z-10" />
                  <p className="font-semibold text-[#111827] text-base leading-tight m-0">
                    {ride.origin}
                  </p>
                  <p className="text-[13px] text-[#6B7280] m-0">{ride.departTime}</p>
                </div>

                {/* Destination */}
                <div className="relative flex flex-col gap-1">
                  <div className="absolute -left-7 top-0.5 w-3.5 h-3.5 rounded-full border-[3px] border-[#EF4444] bg-white z-10" />
                  <p className="font-semibold text-[#111827] text-base leading-tight m-0">
                    {ride.destination}
                  </p>
                  <p className="text-[13px] text-[#6B7280] m-0">
                    <ClockIcon className="inline w-3 h-3 mr-1" />
                    Estimated arrival
                  </p>
                </div>
              </div>

              {/* Divider */}
              <div className="h-px bg-[#E5E7EB] w-full" />

              {/* Card Footer */}
              <div className="flex justify-between items-center">
                {/* Partner Info */}
                <div className="flex items-center gap-2.5">
                  {ride.hasPartner && ride.partnerName ? (
                    <>
                      <div
                        className={`w-8 h-8 rounded-full bg-[#2563EB] flex items-center justify-center text-white text-sm font-semibold border border-[#E5E7EB] ${
                          ride.status === "rejected" ? "opacity-50 grayscale" : ""
                        }`}
                      >
                        {ride.partnerName.charAt(0)}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[11px] text-[#6B7280] uppercase tracking-wider font-semibold">
                          {ride.partnerRole}
                        </span>
                        <span
                          className={`text-sm font-semibold ${
                            ride.status === "rejected"
                              ? "text-[#6B7280] line-through"
                              : "text-[#111827]"
                          }`}
                        >
                          {ride.partnerName}
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-8 h-8 rounded-full bg-[#F3F4F6] flex items-center justify-center border border-dashed border-[#6B7280]">
                        <UserIcon className="w-4 h-4 text-[#6B7280]" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[11px] text-[#6B7280] uppercase tracking-wider font-semibold">
                          {ride.partnerRole}
                        </span>
                        <span className="text-sm text-[#6B7280]">Waiting for request...</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Price */}
                <div
                  className={`text-lg font-bold ${
                    ride.status === "rejected" ? "text-[#6B7280]" : "text-[#111827]"
                  }`}
                >
                  ₹{ride.price}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Custom Tab Styles */}
      <style jsx>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .tab-item {
          padding: 12px 4px;
          font-size: 15px;
          font-weight: 500;
          color: #6b7280;
          cursor: pointer;
          position: relative;
          white-space: nowrap;
          transition: color 0.2s;
          background: transparent;
          border: none;
        }
        .tab-item:hover {
          color: #111827;
        }
        .tab-item.active {
          color: #2563eb;
          font-weight: 600;
        }
        .tab-item.active::after {
          content: "";
          position: absolute;
          bottom: -1px;
          left: 0;
          right: 0;
          height: 2px;
          background: #2563eb;
          border-radius: 2px 2px 0 0;
        }
      `}</style>
    </div>
  );
}
