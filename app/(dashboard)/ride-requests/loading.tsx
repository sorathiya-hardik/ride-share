import { Skeleton } from "@/components/ui/skeleton";

export default function RideRequestsLoading() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-6 w-80" />
      </div>
      <div className="max-w-4xl space-y-4">
        {[1, 2].map((i) => (
          <Skeleton key={i} className="h-44 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}
