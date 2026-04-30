"use client";

import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

export default function WalletError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="max-w-md mx-auto text-center py-16 space-y-4">
      <p className="text-5xl">⚠️</p>
      <h2 className="text-xl font-semibold">Wallet unavailable</h2>
      <p className="text-muted-foreground text-sm">
        {error.message || "Could not load wallet data."}
      </p>
      <div className="flex gap-3 justify-center">
        <Button onClick={reset}>Try Again</Button>
        <Link href={ROUTES.dashboard} className={buttonVariants({ variant: "outline" })}>
          Go Home
        </Link>
      </div>
    </div>
  );
}
