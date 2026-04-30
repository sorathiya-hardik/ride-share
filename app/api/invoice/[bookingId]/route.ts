export const dynamic = "force-dynamic";

import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import InvoiceDocument from "@/lib/invoice/InvoiceDocument";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ bookingId: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { bookingId } = await params;

  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: {
      ride: { include: { creator: { select: { name: true } } } },
      passenger: { select: { name: true } },
    },
  });

  if (!booking) return new Response("Not found", { status: 404 });

  if (booking.passengerId !== session.user.id && booking.ride.creatorId !== session.user.id) {
    return new Response("Forbidden", { status: 403 });
  }

  const data = {
    bookingId: booking.id,
    invoiceDate: booking.createdAt.toISOString(),
    ride: {
      origin: booking.ride.origin,
      destination: booking.ride.destination,
      departAt: booking.ride.departAt.toISOString(),
    },
    creator: { name: booking.ride.creator.name },
    passenger: { name: booking.passenger.name },
    agreedPrice: Number(booking.agreedPrice),
    platformFee: Number(booking.platformFee),
    total: Number(booking.agreedPrice) + Number(booking.platformFee),
    paymentStatus: booking.paymentStatus,
  };

  const buffer = await renderToBuffer(
    // InvoiceDocument wraps react-pdf's <Document> internally; cast to its expected type
    createElement(InvoiceDocument, { data }) as unknown as Parameters<typeof renderToBuffer>[0],
  );

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="invoice-${bookingId.slice(-8)}.pdf"`,
    },
  });
}
