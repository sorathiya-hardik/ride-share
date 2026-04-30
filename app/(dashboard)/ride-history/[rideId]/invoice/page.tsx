import Link from "next/link";
import { notFound } from "next/navigation";
import { getInvoiceData } from "@/lib/actions/invoice.actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button-variants";
import { Separator } from "@/components/ui/separator";
import { BikeIcon, DownloadIcon, MapPinIcon, ArrowRightIcon, ClockIcon } from "@/components/icons";
import { ROUTES } from "@/lib/constants";
import { formatDateTime, formatCurrencyExact } from "@/lib/format";

interface Props {
  params: Promise<{ rideId: string }>;
  searchParams: Promise<{ bookingId?: string }>;
}

export default async function InvoicePage({ params, searchParams }: Props) {
  const { rideId } = await params;
  const { bookingId } = await searchParams;

  if (!bookingId) notFound();

  const result = await getInvoiceData(bookingId);
  if ("error" in result || !result.success || !result.data) notFound();

  const inv = result.data;

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Invoice</h1>
        <a
          href={`/api/invoice/${bookingId}`}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <DownloadIcon size={14} className="mr-1.5" />
          Download PDF
        </a>
      </div>

      <Card>
        <CardHeader className="text-center space-y-1 pb-4">
          <div className="flex justify-center">
            <BikeIcon size={32} className="text-blue-600" />
          </div>
          <CardTitle className="text-lg">RideShare</CardTitle>
          <p className="text-xs text-muted-foreground">Booking Invoice</p>
          <Badge
            className={
              inv.paymentStatus === "SETTLED"
                ? "bg-green-100 text-green-800"
                : "bg-amber-100 text-amber-800"
            }
          >
            {inv.paymentStatus}
          </Badge>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-muted-foreground text-xs">Invoice Date</p>
              <p>{formatDateTime(inv.invoiceDate)}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Booking ID</p>
              <p className="font-mono text-xs truncate">{inv.bookingId.slice(-8).toUpperCase()}</p>
            </div>
          </div>

          <Separator />

          <div className="space-y-2 text-sm">
            <p className="font-medium text-xs text-muted-foreground uppercase tracking-wide">
              Route
            </p>
            <div className="flex items-center gap-1.5 font-medium">
              <MapPinIcon size={14} className="text-blue-500" />
              {inv.ride.origin}
              <ArrowRightIcon size={14} className="text-muted-foreground" />
              {inv.ride.destination}
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <ClockIcon size={12} />
              {formatDateTime(inv.ride.departAt)}
            </p>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-muted-foreground text-xs">Ride Creator</p>
              <p className="font-medium">{inv.creator.name}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Passenger</p>
              <p className="font-medium">{inv.passenger.name}</p>
            </div>
          </div>

          <Separator />

          <div className="space-y-2 text-sm">
            <p className="font-medium text-xs text-muted-foreground uppercase tracking-wide">
              Price Breakdown
            </p>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Agreed price</span>
              <span>{formatCurrencyExact(inv.agreedPrice)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Platform fee</span>
              <span>{formatCurrencyExact(inv.platformFee)}</span>
            </div>
            <div className="flex justify-between border-t pt-2 font-bold">
              <span>Total Paid</span>
              <span>{formatCurrencyExact(inv.total)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between text-sm">
        <Link href={ROUTES.rideHistory} className="text-blue-600 hover:underline">
          ← Back to History
        </Link>
        <Link href={`/find-ride/${rideId}`} className="text-blue-600 hover:underline">
          View Ride →
        </Link>
      </div>
    </div>
  );
}
