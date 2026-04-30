"use client";

import { useRouter } from "next/navigation";
import { MapPin, Calendar, IndianRupee, Bike } from "lucide-react";
import { getPlatformFee, getFeePercentage } from "@/lib/platformFee";
import { createRide } from "@/lib/actions/ride.actions";
import { toast } from "sonner";
import { useFormValidation } from "@/hooks/useFormValidation";
import { RideCreateSchema } from "@/lib/validators";
import { ROUTES } from "@/lib/constants";

export default function CreateRidePage() {
  const router = useRouter();

  const { values, errors, touched, isSubmitting, handleChange, handleBlur, handleSubmit } =
    useFormValidation({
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
          toast.success("Ride created successfully!");
          router.push(ROUTES.findRide);
        }
      },
    });

  const fee = getPlatformFee(values.pricePerSeat);
  const feePercent = getFeePercentage(values.pricePerSeat);
  const creatorReceives = values.pricePerSeat > 0 ? values.pricePerSeat - fee : 0;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-[#2563EB] flex items-center justify-center">
            <Bike className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-[28px] font-semibold text-[#111827]">Offer a Ride</h1>
        </div>
        <p className="text-[15px] text-[#6B7280]">
          Share your empty seat and earn while helping others reach their destination
        </p>
      </div>

      {/* Form Card */}
      <div className="bg-white border border-[#00000014] rounded-xl p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Origin */}
          <div className="space-y-2">
            <label htmlFor="origin" className="block text-[14px] font-medium text-[#111827]">
              Pick-up Location
            </label>
            <div className="flex items-center gap-3 border border-[#00000014] rounded-lg px-3 py-2.5 focus-within:ring-2 focus-within:ring-[#2563EB] focus-within:border-transparent transition-all">
              <MapPin className="w-5 h-5 text-[#2563EB] shrink-0" />
              <input
                id="origin"
                name="origin"
                type="text"
                placeholder="e.g. Koramangala, Bangalore"
                value={values.origin}
                onChange={(e) => handleChange("origin", e.target.value)}
                onBlur={() => handleBlur("origin")}
                className="flex-1 text-[14px] text-[#111827] placeholder:text-[#6B7280] outline-none bg-transparent"
              />
            </div>
            {touched.origin && errors.origin && (
              <p className="text-xs text-[#EF4444] mt-1 flex items-center gap-1">{errors.origin}</p>
            )}
          </div>

          {/* Destination */}
          <div className="space-y-2">
            <label htmlFor="destination" className="block text-[14px] font-medium text-[#111827]">
              Drop-off Location
            </label>
            <div className="flex items-center gap-3 border border-[#00000014] rounded-lg px-3 py-2.5 focus-within:ring-2 focus-within:ring-[#10B981] focus-within:border-transparent transition-all">
              <MapPin className="w-5 h-5 text-[#10B981] shrink-0" />
              <input
                id="destination"
                name="destination"
                type="text"
                placeholder="e.g. Whitefield, Bangalore"
                value={values.destination}
                onChange={(e) => handleChange("destination", e.target.value)}
                onBlur={() => handleBlur("destination")}
                className="flex-1 text-[14px] text-[#111827] placeholder:text-[#6B7280] outline-none bg-transparent"
              />
            </div>
            {touched.destination && errors.destination && (
              <p className="text-xs text-[#EF4444] mt-1 flex items-center gap-1">
                {errors.destination}
              </p>
            )}
          </div>

          {/* Departure Date & Time */}
          <div className="space-y-2">
            <label htmlFor="departAt" className="block text-[14px] font-medium text-[#111827]">
              Departure Date & Time
            </label>
            <div className="flex items-center gap-3 border border-[#00000014] rounded-lg px-3 py-2.5 focus-within:ring-2 focus-within:ring-[#2563EB] focus-within:border-transparent transition-all">
              <Calendar className="w-5 h-5 text-[#6B7280] shrink-0" />
              <input
                id="departAt"
                name="departAt"
                type="datetime-local"
                value={values.departAt}
                onChange={(e) => handleChange("departAt", e.target.value)}
                onBlur={() => handleBlur("departAt")}
                className="flex-1 text-[14px] text-[#111827] outline-none bg-transparent"
              />
            </div>
            {touched.departAt && errors.departAt && (
              <p className="text-xs text-[#EF4444] mt-1 flex items-center gap-1">
                {errors.departAt}
              </p>
            )}
          </div>

          {/* Price per Seat */}
          <div className="space-y-2">
            <label htmlFor="pricePerSeat" className="block text-[14px] font-medium text-[#111827]">
              Price per Seat
            </label>
            <div className="flex items-center gap-3 border border-[#00000014] rounded-lg px-3 py-2.5 focus-within:ring-2 focus-within:ring-[#2563EB] focus-within:border-transparent transition-all">
              <IndianRupee className="w-5 h-5 text-[#6B7280] shrink-0" />
              <input
                id="pricePerSeat"
                name="pricePerSeat"
                type="number"
                placeholder="e.g. 150"
                min={1}
                step={1}
                value={values.pricePerSeat || ""}
                onChange={(e) => handleChange("pricePerSeat", Number(e.target.value) || 0)}
                onBlur={() => handleBlur("pricePerSeat")}
                className="flex-1 text-[14px] text-[#111827] placeholder:text-[#6B7280] outline-none bg-transparent"
              />
            </div>
            {touched.pricePerSeat && errors.pricePerSeat && (
              <p className="text-xs text-[#EF4444] mt-1 flex items-center gap-1">
                {errors.pricePerSeat}
              </p>
            )}
          </div>

          {/* Live Fee Breakdown */}
          {values.pricePerSeat > 0 && (
            <div className="rounded-lg bg-[#EFF6FF] border border-[#DBEAFE] p-4 space-y-3">
              <p className="text-[14px] font-semibold text-[#1E40AF]">Earnings Breakdown</p>
              <div className="space-y-2">
                <div className="flex justify-between text-[14px]">
                  <span className="text-[#6B7280]">Asking price</span>
                  <span className="font-medium text-[#111827]">₹{values.pricePerSeat}</span>
                </div>
                <div className="flex justify-between text-[14px]">
                  <span className="text-[#6B7280]">Platform fee ({feePercent})</span>
                  <span className="font-medium text-[#EF4444]">-₹{fee}</span>
                </div>
                <div className="flex justify-between text-[15px] font-semibold border-t border-[#DBEAFE] pt-2">
                  <span className="text-[#1E40AF]">You receive</span>
                  <span className="text-[#10B981]">₹{creatorReceives}</span>
                </div>
              </div>
            </div>
          )}

          {/* Info Note */}
          <div className="flex items-start gap-2 rounded-lg bg-[#F9FAFB] border border-[#00000014] p-3">
            <Bike className="w-4 h-4 text-[#6B7280] shrink-0 mt-0.5" />
            <p className="text-[13px] text-[#6B7280] leading-relaxed">
              Bike rides have 1 pillion seat available. Platform fee is deducted from the agreed
              price upon successful ride completion.
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#93C5FD] disabled:cursor-not-allowed text-white font-medium text-[14px] py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Creating Ride...
              </>
            ) : (
              <>
                <Bike className="w-4 h-4" />
                Create Ride
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
