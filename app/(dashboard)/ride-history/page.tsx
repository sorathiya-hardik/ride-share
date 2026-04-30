import { verifySession } from "@/lib/session";
import { db } from "@/lib/db";
import { formatDateTime, formatTime } from "@/lib/format";
import { RideHistoryClient } from "@/components/shared/RideHistoryClient";

export default async function RideHistoryPage() {
  const { userId } = await verifySession();

  // Fetch all ride data
  const [createdRides, joinedBookings, rejectedJoined] = await Promise.all([
    db.ride.findMany({
      where: {
        creatorId: userId,
        status: { in: ["COMPLETED", "CANCELLED"] },
      },
      include: {
        bookings: {
          include: { passenger: { select: { id: true, name: true } } },
        },
      },
      orderBy: { departAt: "desc" },
      take: 100,
    }),
    db.booking.findMany({
      where: { passengerId: userId },
      include: {
        ride: {
          include: {
            creator: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    db.joinRequest.findMany({
      where: { passengerId: userId, status: "DECLINED" },
      include: {
        ride: {
          include: {
            creator: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  const allRides = [
    ...createdRides.map((ride) => ({
      id: ride.id,
      date: formatDateTime(ride.departAt),
      departTime: formatTime(ride.departAt),
      origin: ride.origin,
      destination: ride.destination,
      status: (ride.status === "COMPLETED" ? "completed" : "created") as "completed" | "created",
      partnerName: ride.bookings[0]?.passenger.name,
      partnerRole: "Co-rider" as const,
      price: Number(ride.pricePerSeat),
      hasPartner: ride.bookings.length > 0,
    })),
    ...joinedBookings.map((booking) => ({
      id: booking.id,
      date: formatDateTime(booking.ride.departAt),
      departTime: formatTime(booking.ride.departAt),
      origin: booking.ride.origin,
      destination: booking.ride.destination,
      status: (booking.ride.status === "COMPLETED" ? "completed" : "joined") as
        | "completed"
        | "joined",
      partnerName: booking.ride.creator.name,
      partnerRole: "Rider" as const,
      price: Number(booking.agreedPrice) + Number(booking.platformFee),
      hasPartner: true,
    })),
    ...rejectedJoined.map((jr) => ({
      id: jr.id,
      date: formatDateTime(jr.ride.departAt),
      departTime: formatTime(jr.ride.departAt),
      origin: jr.ride.origin,
      destination: jr.ride.destination,
      status: "rejected" as const,
      partnerName: jr.ride.creator.name,
      partnerRole: "Rider" as const,
      price: Number(jr.offeredPrice),
      hasPartner: true,
    })),
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-[#111827] mb-2">Ride History</h1>
        <p className="text-base text-[#6B7280]">
          View your past rides, joined trips, and created requests.
        </p>
      </div>
      <RideHistoryClient rides={allRides} />
    </div>
  );
}
