"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircleIcon, XIcon } from "@/components/icons";
import { getPlatformFee, getFeePercentage } from "@/lib/platformFee";
import { toast } from "sonner";
import { createJoinRequest, respondToCounter } from "@/lib/actions/request.actions";

import type { InsufficientFundsInfo } from "@/types/domain";
import { formatCurrencyExact } from "@/lib/format";
import { ROUTES } from "@/lib/constants";

interface NegotiationModalProps {
  open: boolean;
  onClose: () => void;
  rideId: string;
  listedPrice: number;
  /** If set, we're in counter-offer mode (passenger responding) */
  counterOffer?: {
    requestId: string;
    counterPrice: number;
  };
}

export default function NegotiationModal({
  open,
  onClose,
  rideId,
  listedPrice,
  counterOffer,
}: NegotiationModalProps) {
  const [offerPrice, setOfferPrice] = useState<string>(String(listedPrice));
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [fundsError, setFundsError] = useState<InsufficientFundsInfo | null>(null);

  const price = Number(offerPrice) || 0;
  const fee = getPlatformFee(price);

  async function handleSendOffer() {
    if (price < 1) {
      toast.error("Price must be at least ₹1");
      return;
    }
    setLoading(true);
    setFundsError(null);
    const result = await createJoinRequest(rideId, price);
    setLoading(false);
    if ("insufficientFunds" in result && result.insufficientFunds) {
      setFundsError(result.insufficientFunds);
    } else if ("error" in result) {
      toast.error(result.error);
    } else {
      setSent(true);
      toast.success("Join request sent!");
    }
  }

  async function handleAcceptListed() {
    setLoading(true);
    setFundsError(null);
    const result = await createJoinRequest(rideId, listedPrice);
    setLoading(false);
    if ("insufficientFunds" in result && result.insufficientFunds) {
      setFundsError(result.insufficientFunds);
    } else if ("error" in result) {
      toast.error(result.error);
    } else {
      setSent(true);
      toast.success("Join request sent at listed price!");
    }
  }

  async function handleAcceptCounter() {
    if (!counterOffer) return;
    setLoading(true);
    setFundsError(null);
    const result = await respondToCounter(counterOffer.requestId, true);
    setLoading(false);
    if ("insufficientFunds" in result && result.insufficientFunds) {
      setFundsError(result.insufficientFunds);
    } else if ("error" in result) {
      toast.error(result.error);
    } else {
      setSent(true);
      toast.success("Counter-offer accepted!");
    }
  }

  async function handleRejectCounter() {
    if (!counterOffer) return;
    setLoading(true);
    const result = await respondToCounter(counterOffer.requestId, false);
    setLoading(false);
    if ("error" in result) {
      toast.error(result.error);
    } else {
      onClose();
      toast.info("Counter-offer rejected");
    }
  }

  function handleClose() {
    setSent(false);
    setFundsError(null);
    setOfferPrice(String(listedPrice));
    onClose();
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        background: "rgba(17, 24, 39, 0.7)",
        padding: "24px",
      }}
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-xl flex flex-col overflow-hidden"
        style={{
          width: "100%",
          maxWidth: "440px",
          boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          className="flex items-center justify-between border-b border-[#E5E7EB]"
          style={{ padding: "20px 24px" }}
        >
          <h3 className="text-[18px] font-semibold text-[#111827] m-0">
            {counterOffer ? "Counter-Offer Received" : "Negotiate Price"}
          </h3>
          <button
            onClick={handleClose}
            className="w-8 h-8 flex items-center justify-center text-[#6B7280] hover:bg-[#F3F4F6] rounded-lg cursor-pointer border-0 bg-transparent transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        {sent ? (
          <div
            className="flex flex-col items-center text-center"
            style={{ padding: "48px 24px", gap: "16px" }}
          >
            <CheckCircleIcon size={64} className="text-[#10B981]" />
            <div style={{ gap: "8px" }} className="flex flex-col">
              <p className="text-[16px] font-semibold text-[#111827] m-0">Request Sent!</p>
              <p className="text-[14px] text-[#6B7280] m-0">
                The creator will review your request and respond shortly.
              </p>
            </div>
          </div>
        ) : counterOffer ? (
          <div style={{ padding: "24px", gap: "24px" }} className="flex flex-col">
            {/* Counter Offer Summary */}
            <div
              className="rounded-lg bg-[#F3F4F6] flex flex-col"
              style={{ padding: "16px", gap: "12px" }}
            >
              <div className="flex justify-between items-center">
                <span className="text-[14px] text-[#6B7280]">Counter Price</span>
                <span className="text-[16px] font-semibold text-[#111827]">
                  {formatCurrencyExact(counterOffer.counterPrice)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[14px] text-[#6B7280]">
                  Platform Fee ({getFeePercentage(counterOffer.counterPrice)})
                </span>
                <span className="text-[14px] text-[#111827]">
                  {formatCurrencyExact(getPlatformFee(counterOffer.counterPrice))}
                </span>
              </div>
              <div className="h-px bg-[#E5E7EB]" />
              <div className="flex justify-between items-center">
                <span className="text-[15px] font-semibold text-[#111827]">Total Payable</span>
                <span className="text-[18px] font-bold text-[#111827]">
                  {formatCurrencyExact(
                    counterOffer.counterPrice + getPlatformFee(counterOffer.counterPrice),
                  )}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ padding: "24px", gap: "24px" }} className="flex flex-col">
            {/* Ride Summary */}
            <div
              className="rounded-lg bg-[#F3F4F6] flex items-center justify-between"
              style={{ padding: "16px" }}
            >
              <span className="text-[14px] font-medium text-[#6B7280]">Listed Price</span>
              <span className="text-[20px] font-bold text-[#111827]">₹{listedPrice}</span>
            </div>

            {/* Your Offer Input */}
            <div className="flex flex-col" style={{ gap: "10px" }}>
              <label className="text-[14px] font-medium text-[#111827]">Your Offer</label>
              <div
                className="flex items-center bg-[#F9FAFB] rounded-lg border-2 transition-colors"
                style={{
                  height: "48px",
                  padding: "0 16px",
                  borderColor: "#2563EB",
                  boxShadow: "0 0 0 1px #2563EB",
                }}
              >
                <span className="text-[16px] font-medium text-[#111827] mr-2">₹</span>
                <input
                  type="number"
                  min={1}
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  className="flex-1 bg-transparent border-0 outline-none text-[16px] font-semibold text-[#111827] appearance-none"
                  style={{ fontFamily: "inherit" }}
                  placeholder="Enter amount"
                />
              </div>
              {price > 0 && (
                <span className="text-[12px] text-[#6B7280]">
                  Platform fee of ₹{fee} will be added to the final price.
                </span>
              )}
            </div>
          </div>
        )}

        {/* Insufficient funds banner */}
        {fundsError && (
          <div
            className="mx-6 mb-2 rounded-lg border border-[#EF4444] bg-[#FEF2F2] flex flex-col"
            style={{ padding: "14px 16px", gap: "8px" }}
          >
            <p className="text-[13px] font-semibold text-[#EF4444] m-0">
              Insufficient wallet balance
            </p>
            <div className="flex flex-col" style={{ gap: "4px" }}>
              <div className="flex justify-between text-[13px]">
                <span className="text-[#6B7280]">Current balance</span>
                <span className="text-[#111827] font-medium">
                  {formatCurrencyExact(fundsError.balance)}
                </span>
              </div>
              <div className="flex justify-between text-[13px]">
                <span className="text-[#6B7280]">Required</span>
                <span className="text-[#111827] font-medium">
                  {formatCurrencyExact(fundsError.required)}
                </span>
              </div>
              <div className="flex justify-between text-[13px]">
                <span className="text-[#6B7280]">Shortfall</span>
                <span className="text-[#EF4444] font-semibold">
                  {formatCurrencyExact(fundsError.shortfall)}
                </span>
              </div>
            </div>
            <Link
              href={ROUTES.wallet}
              onClick={handleClose}
              className="text-[13px] font-semibold text-[#2563EB] hover:underline mt-1"
            >
              Top Up Wallet →
            </Link>
          </div>
        )}

        {/* Modal Footer */}
        <div
          className="border-t border-[#E5E7EB] bg-[#F9FAFB] flex flex-col"
          style={{ padding: "20px 24px", gap: "12px" }}
        >
          {sent ? (
            <button
              onClick={handleClose}
              className="w-full h-11 flex items-center justify-center rounded-lg text-[14px] font-semibold cursor-pointer border-0 transition-colors bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
            >
              Close
            </button>
          ) : counterOffer ? (
            <>
              <button
                onClick={handleAcceptCounter}
                disabled={loading}
                className="w-full h-11 flex items-center justify-center rounded-lg text-[14px] font-semibold cursor-pointer border-0 transition-colors bg-[#10B981] text-white hover:bg-[#059669] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Processing..." : "Accept Counter"}
              </button>
              <div className="flex" style={{ gap: "12px" }}>
                <button
                  onClick={handleRejectCounter}
                  disabled={loading}
                  className="flex-1 h-11 flex items-center justify-center rounded-lg text-[14px] font-semibold cursor-pointer border border-[#EF4444] bg-transparent text-[#EF4444] hover:bg-[#FEF2F2] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Reject
                </button>
              </div>
            </>
          ) : (
            <>
              <button
                onClick={handleSendOffer}
                disabled={loading || price < 1}
                className="w-full h-11 flex items-center justify-center rounded-lg text-[14px] font-semibold cursor-pointer border-0 transition-colors bg-[#2563EB] text-white hover:bg-[#1D4ED8] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Sending..." : `Send Offer (₹${price > 0 ? price : "—"})`}
              </button>
              <div className="flex" style={{ gap: "12px" }}>
                <button
                  onClick={handleAcceptListed}
                  disabled={loading}
                  className="flex-1 h-11 flex items-center justify-center rounded-lg text-[14px] font-semibold cursor-pointer border-0 transition-colors bg-[#10B981] text-white hover:bg-[#059669] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Accept ₹{listedPrice}
                </button>
                <button
                  onClick={handleClose}
                  disabled={loading}
                  className="flex-1 h-11 flex items-center justify-center rounded-lg text-[14px] font-semibold cursor-pointer border border-[#EF4444] bg-transparent text-[#EF4444] hover:bg-[#FEF2F2] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
