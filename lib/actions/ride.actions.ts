"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { verifySession } from "@/lib/session";
import { RideCreateSchema } from "@/lib/validators";
import type { RideStatus } from "@prisma/client";
import { ROUTES } from "@/lib/constants";
import { formatCurrencyExact } from "@/lib/format";

export async function createRide(formData: FormData) {
  const { userId } = await verifySession();

  const raw = {
    origin: formData.get("origin"),
    destination: formData.get("destination"),
    departAt: formData.get("departAt"),
    pricePerSeat: Number(formData.get("pricePerSeat")),
  };

  const parsed = RideCreateSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { origin, destination, departAt, pricePerSeat } = parsed.data;

  // Bike: always 1 seat
  const seats = 1;

  const ride = await db.ride.create({
    data: {
      creatorId: userId,
      origin,
      destination,
      departAt: new Date(departAt),
      totalSeats: seats,
      availableSeats: seats,
      pricePerSeat,
    },
    include: {
      creator: { select: { id: true, name: true } },
    },
  });

  // Emit real-time event to all connected clients
  if (global.io) {
    global.io.emit("ride:new", {
      id: ride.id,
      creatorId: ride.creatorId,
      creatorName: ride.creator.name,
      origin: ride.origin,
      destination: ride.destination,
      departAt: ride.departAt.toISOString(),
      totalSeats: ride.totalSeats,
      availableSeats: ride.availableSeats,
      pricePerSeat: Number(ride.pricePerSeat),
      status: ride.status,
    });
  }

  revalidatePath(ROUTES.findRide);
  return { success: true, rideId: ride.id };
}

export async function getRides(filters?: { origin?: string; destination?: string; date?: string }) {
  const where: Record<string, unknown> = {
    status: "OPEN",
    availableSeats: { gt: 0 },
    departAt: { gt: new Date() },
  };

  if (filters?.origin) {
    where.origin = { contains: filters.origin, mode: "insensitive" };
  }
  if (filters?.destination) {
    where.destination = { contains: filters.destination, mode: "insensitive" };
  }
  if (filters?.date) {
    const start = new Date(filters.date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(filters.date);
    end.setHours(23, 59, 59, 999);
    where.departAt = { gte: start, lte: end };
  }

  const rides = await db.ride.findMany({
    where,
    include: { creator: { select: { id: true, name: true } } },
    orderBy: { departAt: "asc" },
  });

  return rides.map((r) => ({
    id: r.id,
    creatorId: r.creatorId,
    creatorName: r.creator.name,
    origin: r.origin,
    destination: r.destination,
    departAt: r.departAt.toISOString(),
    totalSeats: r.totalSeats,
    availableSeats: r.availableSeats,
    pricePerSeat: Number(r.pricePerSeat),
    status: r.status,
  }));
}

export async function getRideById(rideId: string) {
  const ride = await db.ride.findUnique({
    where: { id: rideId },
    include: {
      creator: { select: { id: true, name: true } },
      joinRequests: {
        include: { passenger: { select: { id: true, name: true } } },
        orderBy: { createdAt: "asc" },
      },
      bookings: {
        include: { passenger: { select: { id: true, name: true } } },
      },
    },
  });
  if (!ride) return null;

  return {
    ...ride,
    departAt: ride.departAt.toISOString(),
    pricePerSeat: Number(ride.pricePerSeat),
    joinRequests: ride.joinRequests.map((jr) => ({
      ...jr,
      offeredPrice: Number(jr.offeredPrice),
      counterPrice: jr.counterPrice ? Number(jr.counterPrice) : null,
      createdAt: jr.createdAt.toISOString(),
    })),
    bookings: ride.bookings.map((b) => ({
      ...b,
      agreedPrice: Number(b.agreedPrice),
      platformFee: Number(b.platformFee),
      createdAt: b.createdAt.toISOString(),
    })),
    createdAt: ride.createdAt.toISOString(),
  };
}

export async function updateRideStatus(rideId: string, status: RideStatus) {
  const { userId } = await verifySession();

  const ride = await db.ride.findUnique({ where: { id: rideId } });
  if (!ride) return { error: "Ride not found" };
  if (ride.creatorId !== userId) return { error: "Not authorised" };

  // Handle cancellation: refund all HELD bookings
  if (status === "CANCELLED") {
    const heldBookings = await db.booking.findMany({
      where: { rideId, paymentStatus: "HELD" },
    });
    await db.$transaction(
      heldBookings.map((b) =>
        db.booking.update({
          where: { id: b.id },
          data: { paymentStatus: "REFUNDED" },
        }),
      ),
    );
    // Refund wallets
    for (const booking of heldBookings) {
      const total = Number(booking.agreedPrice) + Number(booking.platformFee);
      await db.$transaction([
        db.user.update({
          where: { id: booking.passengerId },
          data: { walletBalance: { increment: total } },
        }),
        db.walletTransaction.create({
          data: {
            userId: booking.passengerId,
            amount: total,
            type: "REFUND",
            bookingId: booking.id,
            rideId,
          },
        }),
      ]);
      // Notify
      global.io?.to(`user:${booking.passengerId}`).emit("ride:updated", {
        id: crypto.randomUUID(),
        type: "RIDE_STATUS_CHANGED",
        message: `Ride cancelled. ${formatCurrencyExact(total)} refunded to your wallet.`,
        isRead: false,
        relatedRideId: rideId,
        createdAt: new Date().toISOString(),
      });
    }
  }

  // On completion, release funds
  if (status === "COMPLETED") {
    const heldBookings = await db.booking.findMany({
      where: { rideId, paymentStatus: "HELD" },
    });
    for (const booking of heldBookings) {
      const releaseAmount = Number(booking.agreedPrice); // fee stays with platform
      await db.$transaction([
        db.booking.update({
          where: { id: booking.id },
          data: { paymentStatus: "SETTLED" },
        }),
        db.user.update({
          where: { id: ride.creatorId },
          data: { walletBalance: { increment: releaseAmount } },
        }),
        db.walletTransaction.create({
          data: {
            userId: ride.creatorId,
            amount: releaseAmount,
            type: "RELEASE",
            bookingId: booking.id,
            rideId,
          },
        }),
      ]);
    }
  }

  await db.ride.update({ where: { id: rideId }, data: { status } });

  global.io?.to(`ride:${rideId}`).emit("ride:updated", {
    id: crypto.randomUUID(),
    type: "RIDE_STATUS_CHANGED",
    message: `Ride status changed to ${status}.`,
    isRead: false,
    relatedRideId: rideId,
    createdAt: new Date().toISOString(),
  });

  revalidatePath(ROUTES.rideDetail(rideId));
  revalidatePath(ROUTES.rideHistory);
  return { success: true };
}
