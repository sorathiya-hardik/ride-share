"use client";

import {
  AlertTriangleIcon,
  PlusIcon,
  QrCodeIcon,
  BikeIcon,
  ArrowDownToLineIcon,
  ReceiptIcon,
} from "@/components/icons";
import { type TransactionType } from "@/types/domain";
import { formatRelativeDate, formatTime, formatCurrencyExact } from "@/lib/format";

interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  rideSummary?: string | null;
  createdAt: string;
}

interface WalletClientProps {
  balance: number;
  pendingHold: number;
  transactions: Transaction[];
}

export function WalletClient({ balance, pendingHold, transactions }: WalletClientProps) {
  function getTransactionIcon(type: TransactionType, rideSummary?: string | null) {
    if (type === "TOPUP") {
      return {
        icon: <ArrowDownToLineIcon className="w-5 h-5 text-[#059669]" />,
        bg: "bg-[#D1FAE5]",
        title: "Added to Wallet",
      };
    }
    if (type === "REFUND") {
      return {
        icon: <ArrowDownToLineIcon className="w-5 h-5 text-[#059669]" />,
        bg: "bg-[#D1FAE5]",
        title: "Refund Received",
      };
    }
    if (type === "HOLD") {
      // Check if it's a platform fee
      if (rideSummary && rideSummary.toLowerCase().includes("platform fee")) {
        return {
          icon: <ReceiptIcon className="w-5 h-5 text-[#DC2626]" />,
          bg: "bg-[#FEE2E2]",
          title: "Platform Fee",
        };
      }
      // Otherwise it's a ride payment
      return {
        icon: <BikeIcon className="w-5 h-5 text-[#2563EB]" />,
        bg: "bg-[#EFF6FF]",
        title: rideSummary || "Ride Payment",
      };
    }
    // RELEASE - ride earning
    return {
      icon: <BikeIcon className="w-5 h-5 text-[#2563EB]" />,
      bg: "bg-[#EFF6FF]",
      title: rideSummary || "Ride Earning",
    };
  }

  function getTransactionStatus(type: TransactionType) {
    if (type === "HOLD") return { text: "On Hold", color: "text-[#D97706]" };
    return { text: "Completed", color: "text-[#10B981]" };
  }

  function isPositiveAmount(type: TransactionType) {
    return type === "TOPUP" || type === "RELEASE" || type === "REFUND";
  }

  return (
    <div className="w-full max-w-full">
      {/* Top Section with Balance and Notice */}
      <div className="flex flex-wrap gap-6 mb-8 w-full max-w-225">
        {/* Balance Card */}
        <div
          className="bg-white border border-[#E5E7EB] rounded-xl flex flex-col gap-6"
          style={{
            flex: "1 1 350px",
            padding: "28px 24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
          }}
        >
          <div className="flex flex-col gap-1.5">
            <span className="text-[15px] text-[#6B7280] font-medium">Available Balance</span>
            <h3 className="text-[40px] font-bold text-[#111827] leading-none m-0">
              {formatCurrencyExact(balance)}
            </h3>
          </div>
          <div className="flex gap-3 flex-wrap">
            <button
              className="flex-1 bg-[#2563EB] text-white rounded-lg font-semibold text-[14px] flex items-center justify-center gap-2 hover:bg-[#1D4ED8] transition-colors border-0"
              style={{ height: "44px", padding: "0 20px" }}
            >
              <PlusIcon className="w-4.5 h-4.5" />
              Add Money
            </button>
            <button
              className="flex-1 bg-transparent border border-[#E5E7EB] text-[#111827] rounded-lg font-semibold text-[14px] flex items-center justify-center gap-2 hover:bg-[#F9FAFB] transition-colors"
              style={{ height: "44px", padding: "0 20px" }}
            >
              <QrCodeIcon className="w-4.5 h-4.5" />
              Generate QR Code
            </button>
          </div>
          {pendingHold > 0 && (
            <p className="text-[13px] text-[#6B7280] flex items-center gap-1.5 pt-1 m-0">
              <AlertTriangleIcon className="w-4 h-4 text-[#D97706]" />
              {formatCurrencyExact(pendingHold)} held for active rides
            </p>
          )}
        </div>

        {/* Notice Card */}
        <div
          className="bg-[#FFFBEB] border border-[#FEF3C7] rounded-xl flex items-start gap-4"
          style={{
            flex: "1 1 300px",
            padding: "24px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
          }}
        >
          <div className="w-11 h-11 bg-[#FEF3C7] rounded-full flex items-center justify-center shrink-0">
            <AlertTriangleIcon className="w-5 h-5 text-[#D97706]" />
          </div>
          <div className="flex flex-col gap-2 pt-0.5">
            <h4 className="text-[16px] font-semibold text-[#92400E] m-0">
              Minimum Balance Required
            </h4>
            <p className="text-[14px] text-[#B45309] leading-relaxed m-0">
              To ensure seamless ride requests and creations, please maintain a minimum wallet
              balance of <strong>₹100.00</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* Transaction Section */}
      <div className="w-full max-w-225 flex flex-col" style={{ gap: "16px" }}>
        <h3 className="text-[18px] font-semibold text-[#111827] m-0 mb-2">Recent Transactions</h3>

        {transactions.length === 0 ? (
          <div
            className="bg-white border border-[#E5E7EB] rounded-xl text-center"
            style={{
              padding: "64px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
            }}
          >
            <p className="text-[#6B7280] text-[14px] m-0">No transactions yet.</p>
          </div>
        ) : (
          <div
            className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden"
            style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}
          >
            {transactions.map((tx, index) => {
              const { icon, bg, title } = getTransactionIcon(tx.type, tx.rideSummary);
              const status = getTransactionStatus(tx.type);
              const isPositive = isPositiveAmount(tx.type);

              return (
                <div
                  key={tx.id}
                  className={`flex items-center justify-between ${
                    index < transactions.length - 1 ? "border-b border-[#E5E7EB]" : ""
                  }`}
                  style={{ padding: "16px 24px" }}
                >
                  {/* Left Side */}
                  <div className="flex items-center" style={{ gap: "16px" }}>
                    <div
                      className={`${bg} rounded-full flex items-center justify-center shrink-0`}
                      style={{ width: "44px", height: "44px" }}
                    >
                      {icon}
                    </div>
                    <div className="flex flex-col" style={{ gap: "4px" }}>
                      <h4 className="text-[15px] font-semibold text-[#111827] m-0">{title}</h4>
                      <span className="text-[13px] text-[#6B7280] m-0">
                        {`${formatRelativeDate(tx.createdAt)}, ${formatTime(tx.createdAt)}`}
                      </span>
                    </div>
                  </div>

                  {/* Right Side */}
                  <div className="flex flex-col items-end" style={{ gap: "4px" }}>
                    <span
                      className={`text-[16px] font-semibold ${
                        isPositive ? "text-[#10B981]" : "text-[#111827]"
                      }`}
                    >
                      {isPositive ? "+" : "-"}
                      {formatCurrencyExact(Math.abs(tx.amount))}
                    </span>
                    <span className={`text-[13px] font-medium ${status.color}`}>{status.text}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
