"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { verifySession } from "@/lib/session";
import { getPlatformFee } from "@/lib/platformFee";
import { JoinRequestSchema, CounterOfferSchema } from "@/lib/validators";
import { ROUTES } from "@/lib/constants";
import { formatCurrencyExact } from "@/lib/format";

export async function createJoinRequest(rideId: string, offeredPrice: number) {
  const { userId } = await verifySession();

  const parsed = JoinRequestSchema.safeParse({ rideId, offeredPrice });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const ride = await db.ride.findUnique({ where: { id: rideId } });
  if (!ride) return { error: "Ride not found" };
  if (ride.creatorId === userId) return { error: "You cannot join your own ride" };
  if (ride.status !== "OPEN") return { error: "This ride is no longer open" };
  if (ride.availableSeats < 1) return { error: "No seats available" };
  if (ride.departAt < new Date()) return { error: "This ride has already departed" };

  // Check for existing active request
  const existing = await db.joinRequest.findFirst({
    where: {
      passengerId: userId,
      rideId,
      status: { in: ["PENDING", "COUNTER_OFFERED", "ACCEPTED"] },
    },
  });
  if (existing) return { error: "You already have an active request for this ride" };

  // Check wallet balance
  const fee = getPlatformFee(offeredPrice);
  const total = offeredPrice + fee;
  const passenger = await db.user.findUnique({ where: { id: userId } });
  if (!passenger || Number(passenger.walletBalance) < total) {
    const balance = Number(passenger?.walletBalance ?? 0);
    return {
      error: "Insufficient wallet balance",
      insufficientFunds: {
        balance,
        required: total,
        shortfall: Math.max(0, total - balance),
      },
    };
  }

  const request = await db.joinRequest.create({
    data: { passengerId: userId, rideId, offeredPrice },
    include: { passenger: { select: { name: true } } },
  });

  // Notify ride creator
  const notificationMsg = `New join request from ${request.passenger.name} for ₹${offeredPrice}`;
  await db.notification.create({
    data: {
      userId: ride.creatorId,
      type: "JOIN_REQUEST",
      message: notificationMsg,
      relatedRideId: rideId,
      relatedRequestId: request.id,
    },
  });
  global.io?.to(`user:${ride.creatorId}`).emit("request:new", {
    id: request.id,
    type: "JOIN_REQUEST",
    message: notificationMsg,
    isRead: false,
    relatedRideId: rideId,
    relatedRequestId: request.id,
    createdAt: request.createdAt.toISOString(),
  });

  revalidatePath(ROUTES.rideRequests);
  return { success: true, requestId: request.id };
}

export async function respondToRequest(requestId: string, action: "ACCEPT" | "DECLINE") {
  const { userId } = await verifySession();

  const request = await db.joinRequest.findUnique({
    where: { id: requestId },
    include: {
      ride: true,
      passenger: { select: { id: true, name: true } },
    },
  });
  if (!request) return { error: "Request not found" };
  if (request.ride.creatorId !== userId) return { error: "Not authorised" };
  if (request.status !== "PENDING") return { error: "Request is no longer pending" };

  if (action === "DECLINE") {
    await db.joinRequest.update({
      where: { id: requestId },
      data: { status: "DECLINED" },
    });
    const msg = `Your join request for ${request.ride.origin}→${request.ride.destination} was declined.`;
    await db.notification.create({
      data: {
        userId: request.passengerId,
        type: "REQUEST_DECLINED",
        message: msg,
        relatedRideId: request.rideId,
        relatedRequestId: requestId,
      },
    });
    global.io?.to(`user:${request.passengerId}`).emit("request:updated", {
      id: crypto.randomUUID(),
      type: "REQUEST_DECLINED",
      message: msg,
      isRead: false,
      relatedRideId: request.rideId,
      relatedRequestId: requestId,
      createdAt: new Date().toISOString(),
    });
    revalidatePath(ROUTES.rideRequests);
    return { success: true };
  }

  // ACCEPT — atomic transaction
  const agreedPrice = Number(request.offeredPrice);
  const fee = getPlatformFee(agreedPrice);
  const total = agreedPrice + fee;

  // Re-check wallet inside transaction
  const passenger = await db.user.findUnique({
    where: { id: request.passengerId },
  });
  if (!passenger || Number(passenger.walletBalance) < total) {
    const balance = Number(passenger?.walletBalance ?? 0);
    return {
      error: "Insufficient wallet balance",
      insufficientFunds: {
        balance,
        required: total,
        shortfall: Math.max(0, total - balance),
      },
    };
  }

  const newAvailable = request.ride.availableSeats - 1;

  const [booking] = await db.$transaction([
    db.booking.create({
      data: {
        passengerId: request.passengerId,
        rideId: request.rideId,
        joinRequestId: requestId,
        agreedPrice,
        platformFee: fee,
        paymentStatus: "HELD",
      },
    }),
    db.joinRequest.update({
      where: { id: requestId },
      data: { status: "ACCEPTED" },
    }),
    db.ride.update({
      where: { id: request.rideId },
      data: {
        availableSeats: newAvailable,
        status: newAvailable === 0 ? "FULL" : "OPEN",
      },
    }),
    db.user.update({
      where: { id: request.passengerId },
      data: { walletBalance: { decrement: total } },
    }),
    db.walletTransaction.create({
      data: {
        userId: request.passengerId,
        amount: -total,
        type: "HOLD",
        rideId: request.rideId,
      },
    }),
  ]);

  const msg = `Your ride request for ${request.ride.origin}→${request.ride.destination} was accepted! ${formatCurrencyExact(total)} held.`;
  await db.notification.create({
    data: {
      userId: request.passengerId,
      type: "REQUEST_ACCEPTED",
      message: msg,
      relatedRideId: request.rideId,
      relatedRequestId: requestId,
    },
  });
  global.io?.to(`user:${request.passengerId}`).emit("request:updated", {
    id: crypto.randomUUID(),
    type: "REQUEST_ACCEPTED",
    message: msg,
    isRead: false,
    relatedRideId: request.rideId,
    relatedRequestId: requestId,
    createdAt: new Date().toISOString(),
  });

  // Update booking wallet transaction with bookingId
  await db.walletTransaction.updateMany({
    where: {
      userId: request.passengerId,
      type: "HOLD",
      bookingId: null,
      rideId: request.rideId,
    },
    data: { bookingId: booking.id },
  });

  revalidatePath(ROUTES.rideRequests);
  revalidatePath(ROUTES.rideDetail(request.rideId));
  return { success: true };
}

export async function respondWithCounter(requestId: string, counterPrice: number) {
  const { userId } = await verifySession();

  const parsed = CounterOfferSchema.safeParse({ requestId, counterPrice });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const request = await db.joinRequest.findUnique({
    where: { id: requestId },
    include: { ride: true, passenger: { select: { id: true, name: true } } },
  });
  if (!request) return { error: "Request not found" };
  if (request.ride.creatorId !== userId) return { error: "Not authorised" };
  if (request.status !== "PENDING") return { error: "Request is no longer pending" };

  await db.joinRequest.update({
    where: { id: requestId },
    data: { counterPrice, status: "COUNTER_OFFERED" },
  });

  const msg = `Counter-offer of ₹${counterPrice} received for ${request.ride.origin}→${request.ride.destination}.`;
  await db.notification.create({
    data: {
      userId: request.passengerId,
      type: "COUNTER_OFFER",
      message: msg,
      relatedRideId: request.rideId,
      relatedRequestId: requestId,
    },
  });
  global.io?.to(`user:${request.passengerId}`).emit("request:updated", {
    id: crypto.randomUUID(),
    type: "COUNTER_OFFER",
    message: msg,
    isRead: false,
    relatedRideId: request.rideId,
    relatedRequestId: requestId,
    createdAt: new Date().toISOString(),
  });

  revalidatePath(ROUTES.rideRequests);
  return { success: true };
}

export async function respondToCounter(requestId: string, accept: boolean) {
  const { userId } = await verifySession();

  const request = await db.joinRequest.findUnique({
    where: { id: requestId },
    include: { ride: true },
  });
  if (!request) return { error: "Request not found" };
  if (request.passengerId !== userId) return { error: "Not authorised" };
  if (request.status !== "COUNTER_OFFERED") return { error: "No counter-offer pending" };
  if (!request.counterPrice) return { error: "Counter price missing" };

  if (!accept) {
    await db.joinRequest.update({
      where: { id: requestId },
      data: { status: "CANCELLED" },
    });
    revalidatePath(ROUTES.findRideRequests);
    return { success: true };
  }

  // Accept counter-offer — atomic transaction
  const agreedPrice = Number(request.counterPrice);
  const fee = getPlatformFee(agreedPrice);
  const total = agreedPrice + fee;

  const passenger = await db.user.findUnique({ where: { id: userId } });
  if (!passenger || Number(passenger.walletBalance) < total) {
    const balance = Number(passenger?.walletBalance ?? 0);
    return {
      error: "Insufficient wallet balance",
      insufficientFunds: {
        balance,
        required: total,
        shortfall: Math.max(0, total - balance),
      },
    };
  }

  const newAvailable = request.ride.availableSeats - 1;

  const [booking] = await db.$transaction([
    db.booking.create({
      data: {
        passengerId: userId,
        rideId: request.rideId,
        joinRequestId: requestId,
        agreedPrice,
        platformFee: fee,
        paymentStatus: "HELD",
      },
    }),
    db.joinRequest.update({
      where: { id: requestId },
      data: { status: "ACCEPTED" },
    }),
    db.ride.update({
      where: { id: request.rideId },
      data: {
        availableSeats: newAvailable,
        status: newAvailable === 0 ? "FULL" : "OPEN",
      },
    }),
    db.user.update({
      where: { id: userId },
      data: { walletBalance: { decrement: total } },
    }),
    db.walletTransaction.create({
      data: {
        userId,
        amount: -total,
        type: "HOLD",
        rideId: request.rideId,
      },
    }),
  ]);

  const msg = `Counter-offer accepted for ${request.ride.origin}→${request.ride.destination}. ${formatCurrencyExact(total)} held.`;
  await db.notification.create({
    data: {
      userId: request.ride.creatorId,
      type: "COUNTER_ACCEPTED",
      message: msg,
      relatedRideId: request.rideId,
      relatedRequestId: requestId,
    },
  });
  global.io?.to(`user:${request.ride.creatorId}`).emit("request:updated", {
    id: crypto.randomUUID(),
    type: "COUNTER_ACCEPTED",
    message: msg,
    isRead: false,
    relatedRideId: request.rideId,
    relatedRequestId: requestId,
    createdAt: new Date().toISOString(),
  });

  await db.walletTransaction.updateMany({
    where: { userId, type: "HOLD", bookingId: null, rideId: request.rideId },
    data: { bookingId: booking.id },
  });

  revalidatePath(ROUTES.findRideRequests);
  return { success: true };
}
