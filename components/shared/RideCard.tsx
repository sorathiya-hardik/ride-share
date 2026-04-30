"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  MapPinIcon,
  CalendarIcon,
  IndianRupeeIcon,
  UserIcon,
  ArrowRightIcon,
} from "@/components/icons";
import { getPlatformFee, getFeePercentage } from "@/lib/platformFee";
import NegotiationModal from "@/components/shared/NegotiationModal";
import { cn } from "@/lib/utils";
import { formatDateTime, formatNumber, formatCurrencyExact } from "@/lib/format";

export interface RideCardData {
  id: string;
  creatorId: string;
  creatorName: string;
  origin: string;
  destination: string;
  departAt: string;
  availableSeats: number;
  pricePerSeat: number;
  status: string;
}

interface RideCardProps {
  ride: RideCardData;
  currentUserId?: string;
  showRequestButton?: boolean;
}

export default function RideCard({ ride, currentUserId, showRequestButton = true }: RideCardProps) {
  const [modalOpen, setModalOpen] = useState(false);

  const fee = getPlatformFee(ride.pricePerSeat);
  const feePercent = getFeePercentage(ride.pricePerSeat);
  const isCreator = currentUserId === ride.creatorId;
  const isFull = ride.availableSeats === 0;

  const departDate = new Date(ride.departAt);

  return (
    <>
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4 space-y-3">
          {/* Route */}
          <div className="flex items-center gap-2 text-sm font-medium">
            <MapPinIcon size={16} className="text-blue-500 shrink-0" />
            <span className="truncate">{ride.origin}</span>
            <ArrowRightIcon size={14} className="text-muted-foreground shrink-0" />
            <span className="truncate">{ride.destination}</span>
          </div>

          {/* Meta */}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1" suppressHydrationWarning>
              <CalendarIcon size={13} />
              {formatDateTime(departDate)}
            </span>
            <span className="flex items-center gap-1">
              <UserIcon size={13} />
              {ride.creatorName}
            </span>
          </div>

          {/* Seats + Pricing */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1 text-base font-semibold">
                <IndianRupeeIcon size={15} />
                <span suppressHydrationWarning>{formatNumber(ride.pricePerSeat)}</span>
                <span className="text-xs font-normal text-muted-foreground">/ seat</span>
              </div>
              <p className="text-xs text-muted-foreground">
                + ₹{fee} fee ({feePercent}) = {formatCurrencyExact(ride.pricePerSeat + fee)} total
              </p>
            </div>

            <div className="flex flex-col items-end gap-1">
              {ride.availableSeats === 1 && (
                <Badge variant="outline" className="text-amber-600 border-amber-400 text-[10px]">
                  Only 1 seat left!
                </Badge>
              )}
              <Badge
                className={cn(
                  "text-xs",
                  isFull ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700",
                )}
                variant="secondary"
              >
                {isFull
                  ? "Full"
                  : `${ride.availableSeats} seat${ride.availableSeats !== 1 ? "s" : ""} left`}
              </Badge>
            </div>
          </div>

          {/* Action */}
          {showRequestButton && (
            <Button
              className="w-full"
              disabled={isFull || isCreator}
              onClick={() => setModalOpen(true)}
              variant={isFull || isCreator ? "outline" : "default"}
            >
              {isCreator ? "Your Ride" : isFull ? "Fully Booked" : "Request Ride"}
            </Button>
          )}
        </CardContent>
      </Card>

      {!isCreator && !isFull && (
        <NegotiationModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          rideId={ride.id}
          listedPrice={ride.pricePerSeat}
        />
      )}
    </>
  );
}
