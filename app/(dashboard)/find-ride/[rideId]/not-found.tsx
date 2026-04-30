import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { ROUTES } from "@/lib/constants";

export default function RideNotFound() {
  return (
    <div className="max-w-md mx-auto text-center py-16 space-y-4">
      <p className="text-5xl">🚲</p>
      <h2 className="text-xl font-semibold">Ride not found</h2>
      <p className="text-muted-foreground text-sm">
        This ride may have been removed or the link is invalid.
      </p>
      <Link href={ROUTES.findRide} className={buttonVariants({})}>
        Browse Rides
      </Link>
    </div>
  );
}
