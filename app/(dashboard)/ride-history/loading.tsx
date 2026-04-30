import { Skeleton } from "@/components/ui/skeleton";

export default function RideHistoryLoading() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-6 w-64" />
      </div>
      <div className="max-w-4xl space-y-4">
        <Skeleton className="h-12 w-full rounded-lg" />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}
