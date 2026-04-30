import Link from "next/link";
import { verifySession } from "@/lib/session";
import { db } from "@/lib/db";
import {
  formatTime,
  formatDate,
  formatRelativeDate,
  formatCurrency,
  getGreeting,
} from "@/lib/format";
import { ROUTES } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import CreateRideModal from "@/components/shared/CreateRideModal";
import {
  Search,
  Plus,
  ChevronRight,
  CheckCircle,
  Wallet,
  MessageCircle,
  AlertCircle,
} from "lucide-react";

export default async function DashboardPage() {
  const { userId, userName } = await verifySession();

  const [upcomingBooking, recentTransactions] = await Promise.all([
    // Get the next upcoming confirmed ride (as passenger)
    db.booking.findFirst({
      where: {
        passengerId: userId,
        paymentStatus: "HELD",
        ride: {
          status: "OPEN",
          departAt: { gte: new Date() },
        },
      },
      include: {
        ride: {
          include: {
            creator: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: {
        ride: {
          departAt: "asc",
        },
      },
    }),
    // Get recent wallet transactions
    db.walletTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 2,
    }),
  ]);

  const firstName = userName.split(" ")[0];

  const greeting = getGreeting();

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-semibold text-card-foreground mb-2">
          {greeting}, {firstName}!
        </h1>
        <p className="text-base text-muted-foreground">Where are we riding today?</p>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href={ROUTES.findRide}>
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="w-14 h-14 rounded-lg bg-primary flex items-center justify-center shrink-0">
                <Search size={28} className="text-primary-foreground" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-card-foreground mb-1">Find a Ride</h2>
                <p className="text-sm text-muted-foreground">Search for bikes heading your way</p>
              </div>
              <ChevronRight size={24} className="text-muted-foreground shrink-0" />
            </CardContent>
          </Card>
        </Link>

        <CreateRideModal asCard>
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="w-14 h-14 rounded-lg bg-success flex items-center justify-center shrink-0">
                <Plus size={28} className="text-success-foreground" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-card-foreground mb-1">Offer a Ride</h2>
                <p className="text-sm text-muted-foreground">Share your empty seat and earn</p>
              </div>
              <ChevronRight size={24} className="text-muted-foreground shrink-0" />
            </CardContent>
          </Card>
        </CreateRideModal>
      </div>

      {/* Upcoming Ride */}
      {upcomingBooking && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Upcoming Ride</h3>
          </div>

          <Card>
            <CardContent className="p-6 space-y-5">
              {/* Header */}
              <div className="flex justify-between items-center">
                <Badge className="bg-secondary text-secondary-foreground">Upcoming</Badge>
                <span className="text-sm font-medium text-muted-foreground">
                  {formatDate(upcomingBooking.ride.departAt)},{" "}
                  {formatTime(upcomingBooking.ride.departAt)}
                </span>
              </div>

              {/* Route with Timeline */}
              <div className="flex justify-between items-start">
                <div className="space-y-6 relative">
                  {/* Timeline line */}
                  <div className="absolute left-2 top-5 bottom-5 w-0.5 bg-border" />

                  {/* Origin */}
                  <div className="flex items-start gap-4 relative z-10">
                    <div className="w-4 h-4 rounded-full border-4 border-primary bg-background mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {formatTime(upcomingBooking.ride.departAt)}
                      </p>
                      <p className="text-sm text-muted-foreground">{upcomingBooking.ride.origin}</p>
                    </div>
                  </div>

                  {/* Destination */}
                  <div className="flex items-start gap-4 relative z-10">
                    <div className="w-4 h-4 rounded-full border-4 border-success bg-background mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {formatTime(
                          new Date(new Date(upcomingBooking.ride.departAt).getTime() + 45 * 60000),
                        )}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {upcomingBooking.ride.destination}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Price Box */}
                <div className="text-right">
                  <p className="text-xs text-muted-foreground mb-1">Agreed Price</p>
                  <p className="text-3xl font-bold text-foreground">
                    {formatCurrency(Number(upcomingBooking.agreedPrice))}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Platform fee: {formatCurrency(Number(upcomingBooking.platformFee))}
                  </p>
                </div>
              </div>

              {/* Tags */}
              <div className="flex gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-secondary text-secondary-foreground rounded-md text-xs font-medium">
                  <AlertCircle size={14} />
                  Only {upcomingBooking.ride.availableSeats} seat available
                </div>
              </div>

              {/* Footer with Rider Info */}
              <div className="flex justify-between items-center pt-5 border-t border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-sm font-semibold">
                    {upcomingBooking.ride.creator.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{upcomingBooking.ride.creator.name}</p>
                    <p className="text-xs text-muted-foreground">Bike • Verified</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" size="sm">
                    Cancel Ride
                  </Button>
                  <Button size="sm" className="gap-2">
                    <MessageCircle size={16} />
                    Message
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Recent Activity */}
      {recentTransactions.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Recent Activity</h3>
          </div>

          <Card>
            <CardContent className="p-0">
              {recentTransactions.map((tx, idx) => (
                <div
                  key={tx.id}
                  className={`flex items-center gap-4 px-6 py-4 ${
                    idx !== recentTransactions.length - 1 ? "border-b border-border" : ""
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0">
                    {tx.type === "RELEASE" ? (
                      <CheckCircle size={20} className="text-success" />
                    ) : (
                      <Wallet size={20} className="text-primary" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {tx.type === "RELEASE"
                        ? "Ride Completed"
                        : tx.type === "TOPUP"
                          ? "Added money to Wallet"
                          : tx.type === "HOLD"
                            ? "Ride Booked"
                            : "Refund Processed"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatRelativeDate(tx.createdAt)}
                    </p>
                  </div>
                  <div
                    className={`text-base font-semibold ${
                      tx.type === "RELEASE" || tx.type === "TOPUP"
                        ? "text-success"
                        : "text-foreground"
                    }`}
                  >
                    {tx.type === "HOLD" ? "-" : "+"} {formatCurrency(Math.abs(Number(tx.amount)))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
