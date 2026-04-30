"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { QrCodeIcon, CheckCircleIcon } from "@/components/icons";
import { toast } from "sonner";
import { generateQRData, markQRSettled } from "@/lib/actions/wallet.actions";
import { formatCurrencyExact } from "@/lib/format";

export interface QRCodeDialogProps {
  bookingId: string;
  passengerName: string;
  amount: number;
}

export default function QRCodeDialog({ bookingId, passengerName, amount }: QRCodeDialogProps) {
  const [open, setOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [settled, setSettled] = useState(false);

  async function handleGenerate() {
    setLoading(true);
    try {
      const result = await generateQRData(bookingId);
      if ("error" in result) {
        toast.error(result.error);
      } else {
        const QRCode = await import("qrcode");
        const url = await QRCode.toDataURL(result.payload, { width: 256 });
        setQrDataUrl(url);
      }
    } catch {
      toast.error("Failed to generate QR code");
    } finally {
      setLoading(false);
    }
  }

  async function handleMarkSettled() {
    setLoading(true);
    const result = await markQRSettled(bookingId);
    setLoading(false);
    if ("error" in result) {
      toast.error(result.error);
    } else {
      setSettled(true);
      toast.success("Payment marked as settled!");
    }
  }

  function handleClose() {
    setQrDataUrl(null);
    setSettled(false);
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm font-medium hover:bg-muted">
        <QrCodeIcon size={14} /> QR Code
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Offline Payment QR</DialogTitle>
          <DialogDescription>
            Show this QR to {passengerName} for offline payment of {formatCurrencyExact(amount)}.
          </DialogDescription>
        </DialogHeader>

        {settled ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <CheckCircleIcon size={48} className="text-green-500" />
            <p className="font-semibold">Payment Settled</p>
            <Button onClick={handleClose} className="w-full">
              Close
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {!qrDataUrl ? (
              <div className="flex flex-col items-center gap-4 py-4">
                <QrCodeIcon size={64} className="text-[#9CA3AF]" />
                <Button onClick={handleGenerate} disabled={loading} className="w-full">
                  {loading ? "Generating…" : "Generate QR Code"}
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrDataUrl} alt="Payment QR" width={256} height={256} />
                <p className="text-xs text-center text-muted-foreground">
                  Ask the passenger to scan this QR to confirm offline payment.
                </p>
                <Button onClick={handleMarkSettled} disabled={loading} className="w-full">
                  Mark as Settled
                </Button>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
