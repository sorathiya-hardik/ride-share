"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MessageCircleIcon } from "@/components/icons";
import { ChatPanel } from "@/components/shared/ChatPanel";
import RequestResponseClient from "@/components/shared/RequestResponseClient";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { useChatStore } from "@/stores/useChatStore";
import type { RequestStatus } from "@/types/domain";
import { toast } from "sonner";

interface PassengerRequestItem {
  id: string;
  status: RequestStatus;
  offeredPrice: number;
  counterPrice: number | null;
  ride: {
    id: string;
    origin: string;
    destination: string;
    departAt: string; // ISO string
    creatorName: string;
  };
}

interface PassengerRequestsClientProps {
  requests: PassengerRequestItem[];
  currentUserId: string;
  currentUserName: string;
}

function getInitial(name: string): string {
  return name.trim().charAt(0).toUpperCase();
}

function getStatusLabel(status: RequestStatus): {
  label: string;
  className: "success" | "warning" | "danger" | "neutral";
} {
  switch (status) {
    case "PENDING":
      return { label: "Pending", className: "success" };
    case "COUNTER_OFFERED":
      return { label: "Counter Offered", className: "warning" };
    case "ACCEPTED":
      return { label: "Accepted", className: "success" };
    case "DECLINED":
      return { label: "Declined", className: "danger" };
    case "CANCELLED":
      return { label: "Cancelled", className: "neutral" };
    default:
      return { label: status, className: "neutral" };
  }
}

function StatusPill({ status }: { status: RequestStatus }) {
  const { label, className } = getStatusLabel(status);
  const cls =
    className === "success"
      ? "bg-[#ECFDF5] text-[#10B981] border-[#A7F3D0]"
      : className === "warning"
        ? "bg-[#FEF3C7] text-[#F59E0B] border-[#FDE68A]"
        : className === "danger"
          ? "bg-[#FEF2F2] text-[#EF4444] border-[#FCA5A5]"
          : "bg-white text-[#111827] border-[#E5E7EB]";
  return (
    <span
      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border whitespace-nowrap ${cls}`}
    >
      {label}
    </span>
  );
}

export function PassengerRequestsClient({
  requests,
  currentUserId,
  currentUserName,
}: PassengerRequestsClientProps) {
  const router = useRouter();
  const unreadCounts = useChatStore((state) => state.unreadCounts);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    requests[0]?.id ?? null,
  );

  const selectedRequest = useMemo(
    () => requests.find((request) => request.id === selectedRequestId) ?? null,
    [requests, selectedRequestId],
  );

  const showChat =
    selectedRequest?.status === "PENDING" || selectedRequest?.status === "COUNTER_OFFERED";

  return (
    <div
      className="grid gap-4"
      style={{ gridTemplateColumns: "minmax(0, 1.1fr) minmax(320px, 0.9fr)" }}
    >
      {/* ── Left: Request List ─────────────────────────────── */}
      <div className="flex flex-col gap-3">
        {requests.map((req) => {
          const isActive = req.id === selectedRequestId;
          const unread = unreadCounts[req.id] ?? 0;
          return (
            <div
              key={req.id}
              onClick={() => setSelectedRequestId(req.id)}
              className={`border rounded-lg flex flex-col bg-white cursor-pointer transition-colors hover:border-[#2563EB] relative ${
                isActive ? "bg-[#EFF6FF] border-[#2563EB]" : "border-[#E5E7EB]"
              }`}
              style={{ padding: "16px", gap: "12px" }}
            >
              {/* Unread badge */}
              {unread > 0 && (
                <span className="absolute top-3 right-3 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                  {unread}
                </span>
              )}

              {/* Row 1: Avatar + Name + Status */}
              <div className="flex items-center gap-3">
                <div
                  className="rounded-full bg-[#F3F4F6] text-[#111827] flex items-center justify-center text-[14px] font-semibold shrink-0"
                  style={{ width: "40px", height: "40px" }}
                >
                  {getInitial(req.ride.creatorName)}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-[15px] font-medium text-[#111827] m-0 truncate">
                    {req.ride.creatorName}
                  </h4>
                  <div className="text-[12px] text-[#6B7280]">
                    {formatDateTime(new Date(req.ride.departAt))}
                  </div>
                </div>
                <StatusPill status={req.status} />
              </div>

              {/* Row 2: Route */}
              <div className="text-[13px] text-[#6B7280] truncate">
                {req.ride.origin} → {req.ride.destination}
              </div>

              {/* Row 3: Pricing */}
              <div className="text-[13px] text-[#6B7280]">
                Offered: {formatCurrency(req.offeredPrice)}
                {req.counterPrice ? ` · Counter: ${formatCurrency(req.counterPrice)}` : ""}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Right: Chat Panel ──────────────────────────────── */}
      <div className="border border-[#E5E7EB] rounded-lg bg-white overflow-hidden flex flex-col">
        {selectedRequest ? (
          <>
            {/* Panel header */}
            <div className="px-4 py-3 border-b border-[#E5E7EB] bg-[#F9FAFB] shrink-0">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[12px] text-[#6B7280] m-0">Negotiating with</p>
                  <p className="text-[15px] font-semibold text-[#111827] m-0">
                    {selectedRequest.ride.creatorName}
                  </p>
                </div>
                <Link href={`/find-ride/${selectedRequest.ride.id}`}>
                  <Button variant="outline" size="sm">
                    View Ride
                  </Button>
                </Link>
              </div>

              {selectedRequest.status === "COUNTER_OFFERED" && (
                <div className="mt-3">
                  <RequestResponseClient
                    requestId={selectedRequest.id}
                    rideId={selectedRequest.ride.id}
                  />
                </div>
              )}
            </div>

            {/* Chat or empty state */}
            {showChat ? (
              <div className="flex-1 min-h-0">
                <ChatPanel
                  joinRequestId={selectedRequest.id}
                  currentUserId={currentUserId}
                  currentUserName={currentUserName}
                  recipientName={selectedRequest.ride.creatorName}
                  originalPrice={selectedRequest.offeredPrice}
                  counterPrice={selectedRequest.counterPrice ?? undefined}
                  currentPrice={selectedRequest.counterPrice ?? selectedRequest.offeredPrice}
                  onOfferAccepted={(price) => {
                    toast.success(`Offer of ₹${price} accepted!`);
                    router.refresh();
                  }}
                  onOfferRejected={() => {
                    toast.success("Offer rejected");
                    router.refresh();
                  }}
                />
              </div>
            ) : (
              <div className="flex-1 min-h-0 flex items-center justify-center p-6 text-center">
                <div>
                  <MessageCircleIcon size={36} className="mx-auto text-[#9CA3AF]" />
                  <p className="mt-3 text-[14px] font-medium text-[#111827]">Chat unavailable</p>
                  <p className="mt-1 text-[12px] text-[#6B7280]">
                    Only open or counter-offered requests can be negotiated.
                  </p>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 min-h-0 flex items-center justify-center p-6 text-center">
            <div>
              <MessageCircleIcon size={36} className="mx-auto text-[#9CA3AF]" />
              <p className="mt-3 text-[14px] font-medium text-[#111827]">Select a request</p>
              <p className="mt-1 text-[12px] text-[#6B7280]">
                Choose a request from the list to start chatting.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
