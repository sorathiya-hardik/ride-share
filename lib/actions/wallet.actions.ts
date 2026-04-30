"use server";

import { SignJWT, jwtVerify } from "jose";
import { db } from "@/lib/db";
import { verifySession } from "@/lib/session";
import { QR } from "@/lib/constants";

function getQRSecret(): Uint8Array {
  const secret = process.env.QR_SECRET;
  if (!secret) throw new Error("QR_SECRET environment variable is not set");
  return new TextEncoder().encode(secret);
}

// QR payload expires in 15 minutes (spec requirement — see lib/constants QR.EXPIRY)
const QR_EXPIRY = QR.EXPIRY;

export async function getTransactions() {
  const { userId } = await verifySession();

  const transactions = await db.walletTransaction.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      booking: {
        include: {
          ride: { select: { origin: true, destination: true } },
        },
      },
    },
  });

  return transactions.map((t) => ({
    id: t.id,
    amount: Number(t.amount),
    type: t.type,
    createdAt: t.createdAt.toISOString(),
    rideSummary: t.booking?.ride ? `${t.booking.ride.origin}→${t.booking.ride.destination}` : null,
  }));
}

export async function generateQRData(bookingId: string) {
  const { userId } = await verifySession();

  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: { ride: true },
  });
  if (!booking) return { error: "Booking not found" };
  if (booking.ride.creatorId !== userId) return { error: "Not authorised" };
  if (booking.paymentStatus === "SETTLED") return { error: "Payment already settled" };

  const amount = Number(booking.agreedPrice) + Number(booking.platformFee);

  // HMAC-signed JWT — includes bookingId, amount, unique txn nonce, 15-min expiry
  const payload = await new SignJWT({
    bookingId,
    amount,
    // Unique per QR generation — prevents replaying an old scanned code
    nonce: crypto.randomUUID(),
  })
    .setProtectedHeader({ alg: QR.ALGORITHM })
    .setIssuedAt()
    .setExpirationTime(QR_EXPIRY)
    .sign(getQRSecret());

  return { success: true, payload };
}

export async function markQRSettled(bookingId: string) {
  const { userId } = await verifySession();

  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: { ride: true },
  });
  if (!booking) return { error: "Booking not found" };
  if (booking.ride.creatorId !== userId) return { error: "Not authorised" };

  // Idempotency guard
  if (booking.paymentStatus === "SETTLED") {
    return { error: "Already settled" };
  }

  const releaseAmount = Number(booking.agreedPrice);

  await db.$transaction([
    db.booking.update({
      where: { id: bookingId },
      data: { paymentStatus: "SETTLED" },
    }),
    db.user.update({
      where: { id: booking.ride.creatorId },
      data: { walletBalance: { increment: releaseAmount } },
    }),
    db.walletTransaction.create({
      data: {
        userId: booking.ride.creatorId,
        amount: releaseAmount,
        type: "RELEASE",
        bookingId,
        rideId: booking.rideId,
      },
    }),
  ]);

  global.io?.to(`user:${booking.passengerId}`).emit("wallet:update", {
    id: crypto.randomUUID(),
    type: "RIDE_STATUS_CHANGED",
    message: "Offline payment acknowledged by creator.",
    isRead: false,
    relatedRideId: booking.rideId,
    createdAt: new Date().toISOString(),
  });

  return { success: true };
}

export async function processQRScan(payload: string) {
  const { userId } = await verifySession();

  let bookingId: string;
  try {
    // Verifies HMAC signature AND expiry in one call — throws if either fails
    const { payload: claims } = await jwtVerify(payload, getQRSecret(), {
      algorithms: [QR.ALGORITHM],
    });
    if (typeof claims.bookingId !== "string") throw new Error("Invalid claims");
    bookingId = claims.bookingId;
  } catch {
    return { error: "Invalid or expired QR code" };
  }

  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: { ride: true },
  });
  if (!booking) return { error: "Booking not found" };
  if (booking.passengerId !== userId) return { error: "This QR is not for you" };
  if (booking.paymentStatus === "SETTLED") return { error: "Already settled" };

  const releaseAmount = Number(booking.agreedPrice);

  // Atomically settle the booking and credit the creator's wallet.
  await db.$transaction([
    db.booking.update({
      where: { id: bookingId },
      data: { paymentStatus: "SETTLED" },
    }),
    db.user.update({
      where: { id: booking.ride.creatorId },
      data: { walletBalance: { increment: releaseAmount } },
    }),
    db.walletTransaction.create({
      data: {
        userId: booking.ride.creatorId,
        amount: releaseAmount,
        type: "RELEASE",
        bookingId,
        rideId: booking.rideId,
      },
    }),
  ]);

  // Notify the creator that payment was received.
  global.io?.to(`user:${booking.ride.creatorId}`).emit("wallet:update", {
    id: crypto.randomUUID(),
    type: "RIDE_STATUS_CHANGED",
    message: "Payment received via QR scan.",
    isRead: false,
    relatedRideId: booking.rideId,
    createdAt: new Date().toISOString(),
  });

  return { success: true };
}

export async function getWalletInfo() {
  const { userId } = await verifySession();

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { walletBalance: true },
  });

  const heldBookings = await db.booking.findMany({
    where: { passengerId: userId, paymentStatus: "HELD" },
    include: { ride: { select: { origin: true, destination: true } } },
  });

  const pendingHold = heldBookings.reduce(
    (sum, b) => sum + Number(b.agreedPrice) + Number(b.platformFee),
    0,
  );

  return {
    balance: Number(user?.walletBalance ?? 0),
    pendingHold,
    holds: heldBookings.map((b) => ({
      id: b.id,
      amount: Number(b.agreedPrice) + Number(b.platformFee),
      route: `${b.ride.origin}→${b.ride.destination}`,
    })),
  };
}

export async function getCreatorConfirmedBookings() {
  const { userId } = await verifySession();

  const rides = await db.ride.findMany({
    where: { creatorId: userId },
    include: {
      bookings: {
        where: { paymentStatus: { in: ["HELD", "SETTLED"] } },
        include: { passenger: { select: { id: true, name: true } } },
      },
    },
  });

  return rides.flatMap((ride) =>
    ride.bookings.map((b) => ({
      bookingId: b.id,
      passengerName: b.passenger.name,
      passengerId: b.passenger.id,
      amount: Number(b.agreedPrice) + Number(b.platformFee),
      paymentStatus: b.paymentStatus,
      route: `${ride.origin}→${ride.destination}`,
    })),
  );
}
