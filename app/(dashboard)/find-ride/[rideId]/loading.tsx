import { Skeleton } from "@/components/ui/skeleton";

export default function RideDetailLoading() {
  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <Skeleton className="h-36 w-full rounded-lg" />
      <Skeleton className="h-48 w-full rounded-lg" />
    </div>
  );
}
