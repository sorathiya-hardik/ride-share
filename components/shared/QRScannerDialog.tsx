"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircleIcon, QrCodeIcon } from "@/components/icons";
import { toast } from "sonner";
import { processQRScan } from "@/lib/actions/wallet.actions";

export interface QRScannerDialogProps {
  onSettled?: () => void;
}

export default function QRScannerDialog({ onSettled }: QRScannerDialogProps = {}) {
  const [open, setOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [settled, setSettled] = useState(false);
  const [cameraError, setCameraError] = useState(false);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const handleQRResult = useCallback(
    async (payload: string) => {
      stopCamera();
      setLoading(true);
      const result = await processQRScan(payload);
      setLoading(false);
      if ("error" in result) {
        toast.error(result.error);
      } else {
        setSettled(true);
        toast.success("Payment acknowledged!");
        onSettled?.();
      }
    },
    [stopCamera, onSettled],
  );

  const scanLoop = useCallback(
    async (ms: MediaStream) => {
      const jsQR = (await import("jsqr")).default;
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const video = videoRef.current;
      if (!video) return;

      const check = () => {
        if (!ms.active) return;
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, canvas.width, canvas.height);
          if (code?.data) {
            handleQRResult(code.data);
            return;
          }
        }
        requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    },
    [handleQRResult],
  );

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = mediaStream;
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      scanLoop(mediaStream);
    } catch {
      setCameraError(true);
    }
  }, [scanLoop]);

  useEffect(() => {
    if (!open) return;
    startCamera();
    return () => stopCamera();
  }, [open, startCamera, stopCamera]);

  async function handleManualSubmit() {
    if (!manualCode.trim()) return;
    setLoading(true);
    const result = await processQRScan(manualCode.trim());
    setLoading(false);
    if ("error" in result) {
      toast.error(result.error);
    } else {
      setSettled(true);
      toast.success("Payment acknowledged!");
      onSettled?.();
    }
  }

  function handleClose() {
    stopCamera();
    setSettled(false);
    setManualCode("");
    setCameraError(false);
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm font-medium hover:bg-muted">
        <QrCodeIcon size={14} /> Scan QR
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Scan Payment QR</DialogTitle>
          <DialogDescription>
            Scan the QR code shown by the ride creator to confirm payment.
          </DialogDescription>
        </DialogHeader>

        {settled ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <CheckCircleIcon size={48} className="text-green-500" />
            <p className="font-semibold">Payment Confirmed!</p>
            <Button onClick={handleClose} className="w-full">
              Close
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {!cameraError ? (
              <div className="relative rounded-lg overflow-hidden bg-black aspect-square w-full">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                {loading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white text-sm">
                    Processing…
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-amber-600 bg-amber-50 rounded-lg p-3">
                Camera unavailable. Enter the reference code manually below.
              </p>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="manual-code">Or enter reference code</Label>
              <div className="flex gap-2">
                <Input
                  id="manual-code"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Paste QR code data"
                />
                <Button onClick={handleManualSubmit} disabled={loading || !manualCode.trim()}>
                  Submit
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
