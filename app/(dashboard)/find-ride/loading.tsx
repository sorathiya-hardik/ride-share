import { Skeleton } from "@/components/ui/skeleton";
import RideCardSkeleton from "@/components/shared/RideCardSkeleton";

export default function FindRideLoading() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-6 w-80" />
      </div>
      <div className="max-w-4xl space-y-4">
        <Skeleton className="h-32 w-full rounded-lg" />
        {[1, 2, 3].map((i) => (
          <RideCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
