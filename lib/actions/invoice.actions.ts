"use server";

import { db } from "@/lib/db";
import { verifySession } from "@/lib/session";

export async function getInvoiceData(bookingId: string) {
  const { userId } = await verifySession();

  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: {
      ride: { include: { creator: { select: { name: true } } } },
      passenger: { select: { name: true } },
    },
  });
  if (!booking) return { error: "Booking not found" };

  // Only creator or passenger can view invoice
  if (booking.passengerId !== userId && booking.ride.creatorId !== userId) {
    return { error: "Not authorised" };
  }

  return {
    success: true,
    data: {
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
    },
  };
}
