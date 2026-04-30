"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { getPlatformFee, getFeePercentage } from "@/lib/platformFee";
import { createRide } from "@/lib/actions/ride.actions";
import { toast } from "sonner";
import { useFormValidation } from "@/hooks/useFormValidation";
import { RideCreateSchema } from "@/lib/validators";

type ButtonVariant = "default" | "outline" | "ghost" | "secondary" | "destructive" | "link";
type ButtonSize = "default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg";

interface Props {
  /** Text shown on the trigger button */
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Render as a custom trigger instead of a button */
  asCard?: boolean;
  children?: React.ReactNode;
}

export default function CreateRideModal({
  label = "+ Create Ride",
  variant = "default",
  size = "default",
  asCard = false,
  children,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
  } = useFormValidation({
    initialValues: {
      origin: "",
      destination: "",
      departAt: "",
      pricePerSeat: 0,
    },
    schema: RideCreateSchema,
    onSubmit: async (values) => {
      const formData = new FormData();
      formData.set("origin", values.origin);
      formData.set("destination", values.destination);
      formData.set("departAt", values.departAt);
      formData.set("pricePerSeat", values.pricePerSeat.toString());

      const result = await createRide(formData);

      if ("error" in result) {
        toast.error(result.error);
      } else {
        toast.success("Ride created!");
        setOpen(false);
        resetForm();
        router.refresh();
      }
    },
  });

  const fee = getPlatformFee(values.pricePerSeat);
  const feePercent = getFeePercentage(values.pricePerSeat);
  const creatorReceives = values.pricePerSeat > 0 ? values.pricePerSeat - fee : 0;

  function handleOpenChange(next: boolean) {
    if (!isSubmitting) {
      setOpen(next);
      if (!next) resetForm();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {asCard && children ? (
        <div onClick={() => setOpen(true)}>{children}</div>
      ) : (
        <DialogTrigger render={<Button variant={variant} size={size} />}>{label}</DialogTrigger>
      )}
      <DialogContent className="sm:max-w-md" showCloseButton>
        <DialogHeader>
          <DialogTitle>Create a Ride</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <Label htmlFor="cr-origin">From *</Label>
            <Input
              id="cr-origin"
              name="origin"
              placeholder="e.g. Koramangala"
              value={values.origin}
              onChange={(e) => handleChange("origin", e.target.value)}
              onBlur={() => handleBlur("origin")}
            />
            {touched.origin && errors.origin && (
              <p className="text-xs text-[#EF4444]">{errors.origin}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cr-destination">To *</Label>
            <Input
              id="cr-destination"
              name="destination"
              placeholder="e.g. Whitefield"
              value={values.destination}
              onChange={(e) => handleChange("destination", e.target.value)}
              onBlur={() => handleBlur("destination")}
            />
            {touched.destination && errors.destination && (
              <p className="text-xs text-[#EF4444]">{errors.destination}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cr-departAt">Departure Date &amp; Time *</Label>
            <Input
              id="cr-departAt"
              name="departAt"
              type="datetime-local"
              value={values.departAt}
              onChange={(e) => handleChange("departAt", e.target.value)}
              onBlur={() => handleBlur("departAt")}
            />
            {touched.departAt && errors.departAt && (
              <p className="text-xs text-[#EF4444]">{errors.departAt}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cr-price">Price per Seat (₹) *</Label>
            <Input
              id="cr-price"
              name="pricePerSeat"
              type="number"
              placeholder="e.g. 150"
              min={1}
              step={1}
              value={values.pricePerSeat || ""}
              onChange={(e) => handleChange("pricePerSeat", Number(e.target.value) || 0)}
              onBlur={() => handleBlur("pricePerSeat")}
            />
            {touched.pricePerSeat && errors.pricePerSeat && (
              <p className="text-xs text-[#EF4444]">{errors.pricePerSeat}</p>
            )}
          </div>

          {/* Live fee breakdown */}
          {values.pricePerSeat > 0 && (
            <div className="rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] p-3 space-y-1 text-sm">
              <p className="font-medium text-[#1E40AF]">Fee Breakdown</p>
              <div className="flex justify-between text-[#6B7280]">
                <span>Asking price</span>
                <span>₹{values.pricePerSeat}</span>
              </div>
              <div className="flex justify-between text-[#6B7280]">
                <span>Platform fee ({feePercent})</span>
                <span className="text-[#EF4444]">-₹{fee}</span>
              </div>
              <div className="flex justify-between font-semibold text-[#111827] border-t border-[#BFDBFE] pt-1">
                <span>You receive</span>
                <span>₹{creatorReceives}</span>
              </div>
            </div>
          )}

          <p className="text-xs text-[#6B7280]">
            Bike rides have 1 pillion seat. A platform fee is deducted from the agreed price upon
            ride completion.
          </p>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Creating ride…" : "Create Ride"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
