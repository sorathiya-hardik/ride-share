"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  MapPinIcon,
  ClockIcon,
  IndianRupeeIcon,
  UserIcon,
  ArrowRightIcon,
} from "@/components/icons";
import { toast } from "sonner";
import {
  respondToRequest,
  respondWithCounter,
  respondToCounter,
} from "@/lib/actions/request.actions";
import { updateRideStatus, type getRideById } from "@/lib/actions/ride.actions";
import { getPlatformFee } from "@/lib/platformFee";
import QRCodeDialog from "@/components/shared/QRCodeDialog";
import QRScannerDialog from "@/components/shared/QRScannerDialog";
import { ChatPanel } from "@/components/shared/ChatPanel";
import { formatDateTime } from "@/lib/format";
import { ROUTES } from "@/lib/constants";

type RideDetail = NonNullable<Awaited<ReturnType<typeof getRideById>>>;

interface Props {
  ride: RideDetail;
  currentUserId: string;
  currentUserName: string;
}

function statusColor(status: string) {
  if (status === "OPEN") return "bg-green-100 text-green-800";
  if (status === "FULL") return "bg-amber-100 text-amber-800";
  if (status === "COMPLETED") return "bg-blue-100 text-blue-800";
  if (status === "CANCELLED") return "bg-red-100 text-red-800";
  return "bg-[#F3F4F6] text-[#374151]";
}

export default function RideDetailClient({ ride, currentUserId, currentUserName }: Props) {
  const router = useRouter();
  const isCreator = ride.creatorId === currentUserId;

  // Creator: counter-offer input per request
  const [counterInputs, setCounterInputs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  // Passenger booking (if any)
  const myBooking = ride.bookings.find((b) => b.passengerId === currentUserId);
  // My own join request
  const myRequest = ride.joinRequests.find((jr) => jr.passengerId === currentUserId);

  async function act(key: string, fn: () => Promise<{ error?: string; success?: boolean }>) {
    setLoading((prev) => ({ ...prev, [key]: true }));
    const result = await fn();
    setLoading((prev) => ({ ...prev, [key]: false }));
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Done!");
      router.refresh();
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Ride summary */}
      <Card>
        <CardContent className="py-5 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-base font-semibold">
                <MapPinIcon size={16} className="text-blue-500" />
                {ride.origin}
                <ArrowRightIcon size={16} className="text-muted-foreground" />
                {ride.destination}
              </div>
              <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <ClockIcon size={14} />
                  {formatDateTime(ride.departAt)}
                </span>
                <span className="flex items-center gap-1">
                  <UserIcon size={14} />
                  {ride.creator.name}
                </span>
                <span className="flex items-center gap-1">
                  <IndianRupeeIcon size={14} />₹{ride.pricePerSeat}/seat
                </span>
              </div>
            </div>
            <Badge className={statusColor(ride.status) + " shrink-0"}>{ride.status}</Badge>
          </div>

          <Separator />

          <div className="flex gap-6 text-sm">
            <div>
              <p className="text-muted-foreground">Available Seats</p>
              <p className="font-medium">
                {ride.availableSeats} / {ride.totalSeats}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Bookings</p>
              <p className="font-medium">{ride.bookings.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Creator view: manage status */}
      {isCreator && ride.status !== "COMPLETED" && ride.status !== "CANCELLED" && (
        <div className="flex gap-3">
          <Button
            variant="destructive"
            disabled={loading["cancel"]}
            onClick={() => act("cancel", () => updateRideStatus(ride.id, "CANCELLED"))}
          >
            {loading["cancel"] ? "Cancelling…" : "Cancel Ride"}
          </Button>
          <Button
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
            disabled={loading["complete"]}
            onClick={() => act("complete", () => updateRideStatus(ride.id, "COMPLETED"))}
          >
            {loading["complete"] ? "Completing…" : "Mark Completed"}
          </Button>
        </div>
      )}

      {/* Creator view: join requests */}
      {isCreator && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Join Requests (
              {
                ride.joinRequests.filter(
                  (jr) => jr.status === "PENDING" || jr.status === "COUNTER_OFFERED",
                ).length
              }{" "}
              active)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {ride.joinRequests.length === 0 && (
              <p className="text-sm text-muted-foreground py-2">No requests yet.</p>
            )}
            {ride.joinRequests.map((jr) => {
              const key = jr.id;
              return (
                <div key={jr.id} className="border rounded-lg p-3 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-sm">{jr.passenger.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Offered: ₹{jr.offeredPrice}
                        {jr.counterPrice && ` · Counter: ₹${jr.counterPrice}`}
                      </p>
                    </div>
                    <Badge variant="outline" className="shrink-0">
                      {jr.status}
                    </Badge>
                  </div>

                  {jr.status === "PENDING" && (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white"
                        disabled={loading[key + "-accept"]}
                        onClick={() =>
                          act(key + "-accept", () => respondToRequest(jr.id, "ACCEPT"))
                        }
                      >
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={loading[key + "-decline"]}
                        onClick={() =>
                          act(key + "-decline", () => respondToRequest(jr.id, "DECLINE"))
                        }
                      >
                        Decline
                      </Button>

                      <div className="flex items-center gap-2 w-full mt-1">
                        <Input
                          type="number"
                          placeholder="Counter ₹"
                          className="h-8 w-28"
                          value={counterInputs[key] ?? ""}
                          onChange={(e) =>
                            setCounterInputs((prev) => ({
                              ...prev,
                              [key]: e.target.value,
                            }))
                          }
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={loading[key + "-counter"] || !counterInputs[key]}
                          onClick={() => {
                            const cp = Number(counterInputs[key]);
                            if (!cp || cp < 1) return toast.error("Enter a valid counter price");
                            act(key + "-counter", () => respondWithCounter(jr.id, cp));
                          }}
                        >
                          Counter
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Creator: QR code for accepted bookings with HELD payment */}
                  {jr.status === "ACCEPTED" &&
                    (() => {
                      const booking = ride.bookings.find((b) => b.passengerId === jr.passengerId);
                      if (booking && booking.paymentStatus === "HELD") {
                        return (
                          <QRCodeDialog
                            bookingId={booking.id}
                            passengerName={jr.passenger.name}
                            amount={booking.agreedPrice + booking.platformFee}
                          />
                        );
                      }
                      return null;
                    })()}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Passenger view */}
      {!isCreator && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your Request</CardTitle>
          </CardHeader>
          <CardContent>
            {!myRequest ? (
              <p className="text-sm text-muted-foreground">
                You haven&apos;t sent a request for this ride.{" "}
                <Link href={ROUTES.findRide} className="text-blue-600 hover:underline">
                  Browse rides
                </Link>
              </p>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm">
                    <p>
                      Offered: <strong>₹{myRequest.offeredPrice}</strong>
                    </p>
                    {myRequest.counterPrice && (
                      <p>
                        Creator counter: <strong>₹{myRequest.counterPrice}</strong>
                        {myRequest.counterPrice && (
                          <span className="ml-2 text-xs text-muted-foreground">
                            (total: ₹
                            {myRequest.counterPrice + getPlatformFee(myRequest.counterPrice)} incl.
                            fee)
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                  <Badge variant="outline">{myRequest.status}</Badge>
                </div>

                {myRequest.status === "COUNTER_OFFERED" && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 text-white"
                      disabled={loading["counter-accept"]}
                      onClick={() =>
                        act("counter-accept", () => respondToCounter(myRequest.id, true))
                      }
                    >
                      Accept Counter
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={loading["counter-reject"]}
                      onClick={() =>
                        act("counter-reject", () => respondToCounter(myRequest.id, false))
                      }
                    >
                      Reject
                    </Button>
                  </div>
                )}

                {/* QR Scanner for HELD booking */}
                {myBooking && myBooking.paymentStatus === "HELD" && <QRScannerDialog />}

                {myBooking && myBooking.paymentStatus === "SETTLED" && (
                  <p className="text-sm text-emerald-600 font-medium">Payment settled ✓</p>
                )}

                {/* Chat with creator for active requests */}
                {(myRequest.status === "PENDING" || myRequest.status === "COUNTER_OFFERED") && (
                  <div className="mt-4">
                    <p className="text-sm font-semibold text-[#111827] mb-2">Chat with Rider</p>
                    <div style={{ height: 480 }}>
                      <ChatPanel
                        joinRequestId={myRequest.id}
                        currentUserId={currentUserId}
                        currentUserName={currentUserName}
                        recipientName={ride.creator.name}
                        originalPrice={Number(myRequest.offeredPrice)}
                        counterPrice={
                          myRequest.counterPrice ? Number(myRequest.counterPrice) : undefined
                        }
                        currentPrice={
                          myRequest.counterPrice
                            ? Number(myRequest.counterPrice)
                            : Number(myRequest.offeredPrice)
                        }
                        onOfferAccepted={(price) => {
                          toast.success(`Offer of ₹${price} accepted!`);
                          router.refresh();
                        }}
                        onOfferRejected={() => {
                          toast.success("Offer rejected");
                          router.refresh();
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
