import { verifySession } from "@/lib/session";
import { db } from "@/lib/db";
import { MapPinIcon, ClockIcon, ArrowRightIcon } from "@/components/icons";
import { Users } from "lucide-react";
import RideRequestsClient from "@/components/shared/RideRequestsClient";
import EmptyState from "@/components/shared/EmptyState";
import { formatDateTime } from "@/lib/format";

export default async function RideRequestsPage() {
  const { userId } = await verifySession();

  const rides = await db.ride.findMany({
    where: {
      creatorId: userId,
      status: { in: ["OPEN", "FULL"] },
    },
    include: {
      joinRequests: {
        where: { status: { in: ["PENDING", "COUNTER_OFFERED"] } },
        include: { passenger: { select: { id: true, name: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { departAt: "asc" },
    take: 50,
  });

  const serialized = rides.map((r) => ({
    id: r.id,
    origin: r.origin,
    destination: r.destination,
    departAt: r.departAt.toISOString(),
    status: r.status,
    availableSeats: r.availableSeats,
    joinRequests: r.joinRequests.map((jr) => ({
      id: jr.id,
      passengerId: jr.passengerId,
      passengerName: jr.passenger.name,
      offeredPrice: Number(jr.offeredPrice),
      counterPrice: jr.counterPrice ? Number(jr.counterPrice) : null,
      status: jr.status,
    })),
  }));

  if (serialized.length === 0 || serialized.every((r) => r.joinRequests.length === 0)) {
    return (
      <div className="space-y-6">
        <div className="mb-6">
          <h2 className="text-[24px] font-bold text-[#111827] m-0 mb-2">Ride Requests</h2>
          <p className="text-[15px] text-[#6B7280] m-0">
            Review, accept, reject, and track negotiation updates for each passenger request
          </p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl">
          <EmptyState
            icon={<Users />}
            heading="No pending requests"
            description="When riders request to join your rides, they'll appear here for you to review."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-[24px] font-bold text-[#111827] m-0 mb-2">Ride Requests</h2>
        <p className="text-[15px] text-[#6B7280] m-0">
          Review, accept, reject, and track negotiation updates for each passenger request
        </p>
      </div>

      <div className="space-y-6">
        {serialized
          .filter((r) => r.joinRequests.length > 0)
          .map((ride) => (
            <div
              key={ride.id}
              className="bg-white border border-[#E5E7EB] rounded-xl"
              style={{
                padding: "24px",
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
              }}
            >
              {/* Ride Header */}
              <div
                className="flex items-start justify-between pb-4 border-b border-[#E5E7EB] mb-4"
                style={{ gap: "16px" }}
              >
                <div
                  className="flex items-center flex-wrap text-[14px] text-[#111827] font-medium"
                  style={{ gap: "8px" }}
                >
                  <div className="flex items-center" style={{ gap: "8px" }}>
                    <MapPinIcon size={16} className="text-[#2563EB]" />
                    <span>{ride.origin}</span>
                  </div>
                  <ArrowRightIcon size={14} className="text-[#6B7280]" />
                  <span>{ride.destination}</span>
                  <div
                    className="flex items-center text-[#6B7280] font-normal ml-2"
                    style={{ gap: "6px" }}
                  >
                    <ClockIcon size={14} />
                    <span>{formatDateTime(ride.departAt)}</span>
                  </div>
                </div>
                <div className="px-3 py-1.5 bg-[#F3F4F6] text-[#111827] rounded-full text-[12px] font-semibold whitespace-nowrap">
                  Only {ride.availableSeats} seat available
                </div>
              </div>

              {/* Requests Grid */}
              <RideRequestsClient
                rideId={ride.id}
                creatorId={userId}
                creatorName="You"
                requests={ride.joinRequests}
              />
            </div>
          ))}
      </div>
    </div>
  );
}
