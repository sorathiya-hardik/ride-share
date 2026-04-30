import { verifySession } from "@/lib/session";
import { getRides } from "@/lib/actions/ride.actions";
import { getPlatformFee } from "@/lib/platformFee";
import FindRideClient from "@/components/shared/FindRideClient";

interface Props {
  searchParams: Promise<{
    origin?: string;
    destination?: string;
    date?: string;
  }>;
}

export default async function FindRidePage({ searchParams }: Props) {
  const { userId } = await verifySession();
  const params = await searchParams;

  const rawRides = await getRides({
    origin: params.origin,
    destination: params.destination,
    date: params.date,
  });

  // Map rides to include platform fee
  const rides = rawRides.map((ride) => ({
    ...ride,
    platformFee: getPlatformFee(ride.pricePerSeat),
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-[#111827] mb-2">Find a Ride</h1>
        <p className="text-base text-[#6B7280]">Browse available rides and send a join request.</p>
      </div>

      <FindRideClient
        rides={rides}
        defaultOrigin={params.origin ?? ""}
        defaultDestination={params.destination ?? ""}
        defaultDate={params.date ?? ""}
        currentUserId={userId}
      />
    </div>
  );
}
