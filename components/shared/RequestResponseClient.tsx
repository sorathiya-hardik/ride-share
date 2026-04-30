"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { respondToCounter } from "@/lib/actions/request.actions";
import { toast } from "sonner";

interface Props {
  requestId: string;
  rideId: string;
}

export default function RequestResponseClient({ requestId, rideId: _rideId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<"accept" | "reject" | null>(null);

  async function handle(accept: boolean) {
    setLoading(accept ? "accept" : "reject");
    const result = await respondToCounter(requestId, accept);
    setLoading(null);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success(accept ? "Counter-offer accepted!" : "Request rejected.");
      router.refresh();
    }
  }

  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        className="bg-green-600 hover:bg-green-700 text-white"
        disabled={loading !== null}
        onClick={() => handle(true)}
      >
        {loading === "accept" ? "Accepting…" : "Accept Counter"}
      </Button>
      <Button
        size="sm"
        variant="destructive"
        disabled={loading !== null}
        onClick={() => handle(false)}
      >
        {loading === "reject" ? "Rejecting…" : "Reject"}
      </Button>
    </div>
  );
}
