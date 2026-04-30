"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserIcon, AlertCircleIcon } from "@/components/icons";
import { respondToRequest } from "@/lib/actions/request.actions";
import { ChatPanel } from "@/components/shared/ChatPanel";
import { useChatStore } from "@/stores/useChatStore";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
interface Request {
  id: string;
  passengerId: string;
  passengerName: string;
  offeredPrice: number;
  counterPrice: number | null;
  status: string;
}

interface Props {
  rideId: string;
  creatorId: string;
  creatorName: string;
  requests: Request[];
}

export default function RideRequestsClient({
  rideId: _rideId,
  creatorId,
  creatorName,
  requests,
}: Props) {
  const router = useRouter();
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    requests[0]?.id || null,
  );
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const unreadCounts = useChatStore((state) => state.unreadCounts);

  const selectedRequest = requests.find((r) => r.id === selectedRequestId);

  async function act(key: string, fn: () => Promise<{ error?: string }>) {
    setLoading((prev) => ({ ...prev, [key]: true }));
    const result = await fn();
    setLoading((prev) => ({ ...prev, [key]: false }));
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Done!");
      router.refresh();
    }
  }

  function getInitial(name: string): string {
    return name.charAt(0).toUpperCase();
  }

  function getStatusLabel(status: string): {
    label: string;
    className: string;
  } {
    if (status === "PENDING") return { label: "NEW_REQUEST", className: "success" };
    if (status === "COUNTER_OFFERED") return { label: "COUNTER_OFFERED", className: "warning" };
    if (status === "ACCEPTED") return { label: "ACCEPTED", className: "success" };
    return { label: status, className: "" };
  }

  return (
    <div
      className="grid gap-4"
      style={{
        gridTemplateColumns: "minmax(0, 1.1fr) minmax(320px, 0.9fr)",
      }}
    >
      {/* Passenger List */}
      <div className="flex flex-col" style={{ gap: "16px" }}>
        {requests.map((req) => {
          const { label, className } = getStatusLabel(req.status);
          const isActive = selectedRequestId === req.id;

          return (
            <div
              key={req.id}
              className={`border rounded-lg flex flex-col bg-white cursor-pointer transition-colors hover:border-[#2563EB] relative ${
                isActive ? "bg-[#EFF6FF] border-[#2563EB]" : "border-[#E5E7EB]"
              }`}
              style={{ padding: "16px", gap: "12px" }}
              onClick={() => setSelectedRequestId(req.id)}
            >
              {/* Unread Badge */}
              {unreadCounts[req.id] > 0 ? (
                <div className="absolute top-4 right-4">
                  <Badge className="bg-red-500 hover:bg-red-600 text-white">
                    {unreadCounts[req.id]}
                  </Badge>
                </div>
              ) : null}

              {/* Passenger Header */}
              <div className="flex justify-between items-center" style={{ gap: "12px" }}>
                <div className="flex items-center" style={{ gap: "12px" }}>
                  <div
                    className="rounded-full bg-[#F3F4F6] text-[#111827] flex items-center justify-center text-[14px] font-semibold shrink-0"
                    style={{ width: "40px", height: "40px" }}
                  >
                    {getInitial(req.passengerName)}
                  </div>
                  <div className="flex flex-col" style={{ gap: "4px" }}>
                    <h4 className="text-[15px] font-medium text-[#111827] m-0">
                      {req.passengerName}
                    </h4>
                    <div className="text-[12px] text-[#6B7280]">Requested recently</div>
                  </div>
                </div>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border whitespace-nowrap ${
                    className === "success"
                      ? "bg-[#ECFDF5] text-[#10B981] border-[#A7F3D0]"
                      : className === "warning"
                        ? "bg-[#FEF3C7] text-[#F59E0B] border-[#FDE68A]"
                        : "bg-white text-[#111827] border-[#E5E7EB]"
                  }`}
                >
                  {label}
                </span>
              </div>

              {/* Pricing Info */}
              <div className="text-[13px] text-[#6B7280]">
                Offered: ₹{req.offeredPrice}
                {req.counterPrice && ` · Your counter: ₹${req.counterPrice}`}
              </div>

              {/* Status Text */}
              {req.status === "COUNTER_OFFERED" && (
                <div className="text-[13px] text-[#F59E0B] font-medium">
                  Waiting for passenger to respond...
                </div>
              )}
              {req.status === "PENDING" && (
                <div
                  className="text-[13px] text-[#10B981] font-medium flex items-center"
                  style={{ gap: "6px" }}
                >
                  <AlertCircleIcon className="w-3.5 h-3.5" />
                  First Come First Serve
                </div>
              )}

              {/* Action Buttons - Only for active card */}
              {isActive && req.status === "PENDING" && (
                <div className="flex flex-wrap" style={{ gap: "12px", marginTop: "4px" }}>
                  <button
                    disabled={loading[req.id + "-accept"]}
                    onClick={(e) => {
                      e.stopPropagation();
                      act(req.id + "-accept", () => respondToRequest(req.id, "ACCEPT"));
                    }}
                    className="px-5 py-2.5 rounded-lg text-[14px] font-medium cursor-pointer border-0 transition-colors bg-[#2563EB] text-white hover:bg-[#1D4ED8] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    Accept
                  </button>
                  <button
                    disabled={loading[req.id + "-decline"]}
                    onClick={(e) => {
                      e.stopPropagation();
                      act(req.id + "-decline", () => respondToRequest(req.id, "DECLINE"));
                    }}
                    className="px-5 py-2.5 rounded-lg text-[14px] font-medium cursor-pointer bg-white border border-[#E5E7EB] text-[#111827] hover:bg-[#F9FAFB] transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Negotiation Panel */}
      <div className="border border-[#E5E7EB] rounded-lg bg-white overflow-hidden flex flex-col">
        {selectedRequestId ? (
          selectedRequest ? (
            <ChatPanel
              joinRequestId={selectedRequestId}
              currentUserId={creatorId}
              currentUserName={creatorName}
              recipientName={selectedRequest.passengerName}
              originalPrice={selectedRequest.offeredPrice}
              currentPrice={selectedRequest.counterPrice || selectedRequest.offeredPrice}
              counterPrice={selectedRequest.counterPrice ?? undefined}
              onOfferAccepted={(price) => {
                toast.success(`Offer of ₹${price} accepted!`);
                router.refresh();
              }}
              onOfferRejected={() => {
                toast.success("Offer rejected");
                router.refresh();
              }}
            />
          ) : null
        ) : (
          <div
            className="flex flex-col items-center justify-center text-center"
            style={{ padding: "48px 24px", gap: "12px" }}
          >
            <UserIcon size={64} className="text-[#D1D5DB]" />
            <div>
              <h4 className="text-[16px] font-semibold text-[#111827] m-0 mb-2">
                No Request Selected
              </h4>
              <p className="text-[14px] text-[#6B7280] m-0">
                Select a passenger request to view details
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
