import Link from "next/link";
import { verifySession } from "@/lib/session";
import { db } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button-variants";
import { ROUTES } from "@/lib/constants";
import { PassengerRequestsClient } from "@/components/shared/PassengerRequestsClient";

export default async function FindRideRequestsPage() {
  const { userId, userName } = await verifySession();

  const requests = await db.joinRequest.findMany({
    where: { passengerId: userId },
    include: {
      ride: {
        select: {
          id: true,
          origin: true,
          destination: true,
          departAt: true,
          status: true,
          creator: { select: { name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-[24px] font-bold text-[#111827] m-0 mb-2">My Ride Requests</h2>
        <p className="text-[15px] text-[#6B7280] m-0">
          Select a request to view details and negotiate with the rider in real time
        </p>
      </div>

      {requests.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>No requests yet.</p>
            <Link href={ROUTES.findRide} className={buttonVariants({ className: "mt-4" })}>
              Browse Rides
            </Link>
          </CardContent>
        </Card>
      ) : (
        <PassengerRequestsClient
          requests={requests.map((req) => ({
            id: req.id,
            status: req.status,
            offeredPrice: Number(req.offeredPrice),
            counterPrice: req.counterPrice ? Number(req.counterPrice) : null,
            ride: {
              id: req.ride.id,
              origin: req.ride.origin,
              destination: req.ride.destination,
              departAt: req.ride.departAt.toISOString(),
              creatorName: req.ride.creator.name ?? "Rider",
            },
          }))}
          currentUserId={userId}
          currentUserName={userName}
        />
      )}
    </div>
  );
}
