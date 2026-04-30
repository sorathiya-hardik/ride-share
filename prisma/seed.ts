import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { loadEnvFile } from "node:process";
import bcrypt from "bcryptjs";

try {
  loadEnvFile(".env.local");
} catch {
  try {
    loadEnvFile(".env");
  } catch {
    // Neither file found — safe to ignore
  }
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set");
}

// SQLite doesn't need an adapter
const prisma = connectionString.startsWith("file:")
  ? new PrismaClient({})
  : new PrismaClient({
      adapter: new PrismaPg({ connectionString }),
    });

async function main() {
  const passwordHash = await bcrypt.hash("password123", 12);

  // Seed two test users with ₹1000 wallet each
  const alice = await prisma.user.upsert({
    where: { mobile: "9000000001" },
    update: {},
    create: {
      name: "Alice Sharma",
      mobile: "9000000001",
      email: "alice@example.com",
      passwordHash,
      walletBalance: 1000,
    },
  });

  const bob = await prisma.user.upsert({
    where: { mobile: "9000000002" },
    update: {},
    create: {
      name: "Bob Mehta",
      mobile: "9000000002",
      email: "bob@example.com",
      passwordHash,
      walletBalance: 1000,
    },
  });

  console.log(`✅ Seeded users: ${alice.name} (${alice.mobile}), ${bob.name} (${bob.mobile})`);
  console.log("   Password for both: password123");

  // Create a future ride by Alice
  const futureDate = new Date();
  futureDate.setHours(futureDate.getHours() + 3); // 3 hours from now

  const ride = await prisma.ride.upsert({
    where: { id: "demo-ride-001" },
    update: {},
    create: {
      id: "demo-ride-001",
      creatorId: alice.id,
      origin: "Tech Park, Block A",
      destination: "MG Road Metro Station",
      departAt: futureDate,
      totalSeats: 1,
      availableSeats: 0, // Booked by Bob
      pricePerSeat: 60,
      status: "OPEN",
    },
  });

  // Create a join request FIRST (before booking due to FK constraint)
  await prisma.joinRequest.upsert({
    where: { id: "demo-request-001" },
    update: {},
    create: {
      id: "demo-request-001",
      passengerId: bob.id,
      rideId: ride.id,
      offeredPrice: 60,
      status: "ACCEPTED",
    },
  });

  // Now create the booking
  const booking = await prisma.booking.upsert({
    where: { id: "demo-booking-001" },
    update: {},
    create: {
      id: "demo-booking-001",
      passengerId: bob.id,
      rideId: ride.id,
      joinRequestId: "demo-request-001",
      agreedPrice: 60,
      platformFee: 1,
      paymentStatus: "HELD",
      seatCount: 1,
    },
  });

  // Create wallet transactions
  await prisma.walletTransaction.create({
    data: {
      userId: bob.id,
      amount: 61, // ride price + platform fee
      type: "HOLD",
      bookingId: booking.id,
      rideId: ride.id,
    },
  });

  await prisma.walletTransaction.create({
    data: {
      userId: alice.id,
      amount: 500,
      type: "TOPUP",
    },
  });

  console.log(`✅ Seeded ride: ${ride.origin} → ${ride.destination}`);
  console.log(`✅ Seeded booking for ${bob.name} on this ride`);
  console.log(`✅ Seeded wallet transactions`);

  // =========================================================================
  // CHAT FEATURE SEED DATA
  // =========================================================================

  // Create a second ride for testing chat with PENDING request
  const chatTestRide = await prisma.ride.upsert({
    where: { id: "demo-ride-chat-001" },
    update: {},
    create: {
      id: "demo-ride-chat-001",
      creatorId: alice.id,
      origin: "Koramangala",
      destination: "Indiranagar",
      departAt: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
      totalSeats: 2,
      availableSeats: 2,
      pricePerSeat: 100,
      status: "OPEN",
    },
  });

  // Create a PENDING join request for chat testing
  const chatRequest = await prisma.joinRequest.upsert({
    where: { id: "demo-request-chat-001" },
    update: {},
    create: {
      id: "demo-request-chat-001",
      passengerId: bob.id,
      rideId: chatTestRide.id,
      offeredPrice: 100,
      status: "PENDING",
      lastMessageAt: new Date(),
    },
  });

  // Add chat messages between Alice and Bob
  await prisma.chatMessage.create({
    data: {
      joinRequestId: chatRequest.id,
      senderId: bob.id,
      recipientId: alice.id,
      content: "Hi! Can I join your ride to Indiranagar?",
      messageType: "TEXT",
      isRead: true,
      readAt: new Date(),
      createdAt: new Date(Date.now() - 5 * 60 * 1000), // 5 min ago
    },
  });

  await prisma.chatMessage.create({
    data: {
      joinRequestId: chatRequest.id,
      senderId: alice.id,
      recipientId: bob.id,
      content: "Sure! The ride is ₹100 per seat. Will depart in 2 hours.",
      messageType: "TEXT",
      isRead: false,
      createdAt: new Date(Date.now() - 4 * 60 * 1000), // 4 min ago
    },
  });

  await prisma.chatMessage.create({
    data: {
      joinRequestId: chatRequest.id,
      senderId: bob.id,
      recipientId: alice.id,
      content: "Can you do ₹90?",
      messageType: "TEXT",
      isRead: true,
      readAt: new Date(),
      createdAt: new Date(Date.now() - 3 * 60 * 1000), // 3 min ago
    },
  });

  // Counter offer from Alice
  await prisma.chatMessage.create({
    data: {
      joinRequestId: chatRequest.id,
      senderId: alice.id,
      recipientId: bob.id,
      content: "I can do ₹95 for you, but not ₹90. Final offer.",
      messageType: "COUNTER_OFFER",
      metadata: {
        offerAmount: 95,
      },
      isRead: false,
      createdAt: new Date(Date.now() - 2 * 60 * 1000), // 2 min ago
    },
  });

  // Bob accepts the offer
  await prisma.chatMessage.create({
    data: {
      joinRequestId: chatRequest.id,
      senderId: bob.id,
      recipientId: alice.id,
      content: "Done! ₹95 is fine. Let's go!",
      messageType: "ACCEPT_OFFER",
      metadata: {
        offerAmount: 95,
      },
      isRead: false,
      createdAt: new Date(Date.now() - 1 * 60 * 1000), // 1 min ago
    },
  });

  console.log(`\n✅ Seeded chat test ride: ${chatTestRide.origin} → ${chatTestRide.destination}`);
  console.log(`✅ Seeded pending join request with 5 chat messages`);
  console.log("   - 3 TEXT messages between Alice and Bob");
  console.log("   - 1 COUNTER_OFFER (₹95)");
  console.log("   - 1 ACCEPT_OFFER");

  console.log("\n📍 LOGIN INSTRUCTIONS:");
  console.log("   Alice (Ride Creator):");
  console.log("   - Mobile: 9000000001");
  console.log("   - Password: password123");
  console.log("   - Wallet: ₹1500 (+ ₹500 topup)");
  console.log("   - Go to 'Ride Requests' to see Bob's pending request + chat");
  console.log("");
  console.log("   Bob (Passenger):");
  console.log("   - Mobile: 9000000002");
  console.log("   - Password: password123");
  console.log("   - Wallet: ₹1000");
  console.log("   - Go to 'Find a Ride' to see Alice's rides + chat");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
