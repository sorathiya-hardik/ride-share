"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import QRCodeDialog from "@/components/shared/QRCodeDialog";
import { formatCurrencyExact } from "@/lib/format";

interface Booking {
  bookingId: string;
  passengerName: string;
  passengerId: string;
  amount: number;
  paymentStatus: string;
  route: string;
}

interface Props {
  bookings: Booking[];
}

export default function WalletQRSection({ bookings }: Props) {
  const heldBookings = bookings.filter((b) => b.paymentStatus === "HELD");
  if (heldBookings.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Offline Payment — Generate QR</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Generate a QR code for passengers who will pay in cash. Once they scan it, the held funds
          are released to your wallet.
        </p>
        {heldBookings.map((b) => (
          <div
            key={b.bookingId}
            className="flex items-center justify-between border rounded-lg p-3 gap-3"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium">{b.passengerName}</p>
              <p className="text-xs text-muted-foreground truncate">{b.route}</p>
              <p className="text-xs font-medium mt-0.5">{formatCurrencyExact(b.amount)}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Badge
                variant="outline"
                className="text-xs bg-amber-50 text-amber-700 border-amber-200"
              >
                HELD
              </Badge>
              <QRCodeDialog
                bookingId={b.bookingId}
                passengerName={b.passengerName}
                amount={b.amount}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
