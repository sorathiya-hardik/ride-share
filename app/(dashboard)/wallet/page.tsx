import { verifySession } from "@/lib/session";
import {
  getWalletInfo,
  getTransactions,
  getCreatorConfirmedBookings,
} from "@/lib/actions/wallet.actions";
import { formatCurrencyExact } from "@/lib/format";
import WalletQRSection from "@/components/shared/WalletQRSection";
import { WalletClient } from "@/components/shared/WalletClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangleIcon } from "@/components/icons";

export default async function WalletPage() {
  await verifySession();

  const [walletInfo, transactions, creatorBookings] = await Promise.all([
    getWalletInfo(),
    getTransactions(),
    getCreatorConfirmedBookings(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-[#111827] mb-2">My Wallet</h1>
        <p className="text-base text-[#6B7280]">
          Manage your funds, add money, and view your transaction history.
        </p>
      </div>

      {/* Held funds warning */}
      {walletInfo.holds.length > 0 && (
        <Card className="max-w-4xl border-[#FCD34D] bg-[#FEF3C7] shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-[15px] text-[#92400E] flex items-center gap-2">
              <AlertTriangleIcon size={18} /> Held Amounts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {walletInfo.holds.map((h) => (
              <div key={h.id} className="flex justify-between text-[14px] text-[#78350F]">
                <span>{h.route}</span>
                <span className="font-medium">{formatCurrencyExact(h.amount)}</span>
              </div>
            ))}
            <p className="text-[13px] text-[#92400E] pt-2">
              These will be released when rides complete or cancelled.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Creator QR section */}
      {creatorBookings.length > 0 && (
        <div className="max-w-4xl">
          <WalletQRSection bookings={creatorBookings} />
        </div>
      )}

      {/* Wallet UI */}
      <WalletClient
        balance={walletInfo.balance}
        pendingHold={walletInfo.pendingHold}
        transactions={transactions}
      />
    </div>
  );
}
