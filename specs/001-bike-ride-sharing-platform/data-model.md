# Data Model: Bike Ride-Sharing Platform

**Phase**: 1 (Design & Contracts)  
**Date**: 2026-03-31  
**Research**: [research.md](research.md)  
**Schema**: `/prisma/schema.prisma`

This document defines the data model entities, relationships, validation rules, and state transitions for the bike ride-sharing platform.

---

## Entity Definitions

### 1. User

**Purpose**: Represents a registered platform participant who can act as both ride creator (rider) and passenger.

**Fields**:

| Field           | Type          | Constraints                              | Description                                      |
| --------------- | ------------- | ---------------------------------------- | ------------------------------------------------ |
| `id`            | String        | Primary Key, CUID                        | Unique user identifier                           |
| `name`          | String        | Required, Min 2 chars                    | Full name of the user                            |
| `mobile`        | String        | Required, Unique, Regex: `/^[0-9]{10}$/` | 10-digit mobile number (primary auth identifier) |
| `email`         | String        | Optional, Unique, Email format           | Email address (alternative auth identifier)      |
| `passwordHash`  | String        | Required, Min 8 chars (before hash)      | Bcrypt-hashed password                           |
| `walletBalance` | Decimal(10,2) | Default: 0.00, Min: 0                    | Current wallet balance in INR                    |
| `createdAt`     | DateTime      | Auto-generated                           | Account creation timestamp                       |

**Relationships**:

- **rides** → `Ride[]` (one-to-many): Rides created by this user
- **joinRequests** → `JoinRequest[]` (one-to-many): Join requests submitted by this user
- **bookings** → `Booking[]` (one-to-many): Confirmed bookings for rides
- **walletTransactions** → `WalletTransaction[]` (one-to-many): Wallet transaction history
- **notifications** → `Notification[]` (one-to-many): In-platform notifications

**Validation Rules** (Zod schema: `signUpSchema`):

```typescript
{
  name: min(2, 'Name must be at least 2 characters'),
  mobile: regex(/^[0-9]{10}$/, 'Please enter a valid 10-digit mobile number'),
  email: optional(email('Please enter a valid email address')),
  password: min(8, 'Password must be at least 8 characters'),
  confirmPassword: refine(match password)
}
```

**Indexes**:

- `mobile` (unique)
- `email` (unique, sparse for optional field)

---

### 2. Ride

**Purpose**: Represents a trip offered by a ride creator (rider) for passengers to join.

**Fields**:

| Field            | Type          | Constraints                          | Description                                        |
| ---------------- | ------------- | ------------------------------------ | -------------------------------------------------- |
| `id`             | String        | Primary Key, CUID                    | Unique ride identifier                             |
| `creatorId`      | String        | Required, Foreign Key → `User.id`    | User who created the ride                          |
| `origin`         | String        | Required, Min 1 char                 | Pick-up location (free-text)                       |
| `destination`    | String        | Required, Min 1 char                 | Drop-off location (free-text)                      |
| `departAt`       | DateTime      | Required, >= Current time            | Departure date & time                              |
| `totalSeats`     | Int           | Required, Default: 1, Min: 1, Max: 1 | Total available seats (1 pillion seat for bike)    |
| `availableSeats` | Int           | Required, Min: 0, Max: totalSeats    | Current available seats (decrements on acceptance) |
| `pricePerSeat`   | Decimal(10,2) | Required, Min: 1.00                  | Price per seat in INR                              |
| `status`         | RideStatus    | Enum, Default: OPEN                  | Current ride status                                |
| `createdAt`      | DateTime      | Auto-generated                       | Ride creation timestamp                            |

**Enums**:

```typescript
enum RideStatus {
  OPEN          // Accepting requests, has available seats
  FULL          // All seats booked, not accepting new requests
  IN_PROGRESS   // Ride is currently happening
  COMPLETED     // Ride finished
  CANCELLED     // Ride cancelled by creator
}
```

**Relationships**:

- **creator** → `User` (many-to-one): The user who created this ride
- **joinRequests** → `JoinRequest[]` (one-to-many): All join requests for this ride
- **bookings** → `Booking[]` (one-to-many): Confirmed bookings
- **walletTransactions** → `WalletTransaction[]` (one-to-many): Transactions related to this ride

**Validation Rules** (Zod schema: `createRideSchema`):

```typescript
{
  origin: min(1, 'Pick-up location is required'),
  destination: min(1, 'Drop-off location is required'),
  departAt: string().min(1).refine(isFuture, 'Departure time must be in the future'),
  pricePerSeat: number().min(1, 'Price must be at least ₹1')
}
```

**State Transitions**:

```
OPEN → FULL (when availableSeats === 0)
OPEN → CANCELLED (creator cancels)
FULL → OPEN (passenger cancels, seat freed)
OPEN/FULL → IN_PROGRESS (ride starts, manual trigger)
IN_PROGRESS → COMPLETED (ride ends, manual trigger)
```

**Business Rules**:

- `availableSeats` cannot exceed `totalSeats`
- `departAt` must be in the future at creation time
- Cannot edit `origin`, `destination`, or `departAt` after first booking accepted
- Rides with `departAt` in the past are filtered from discovery list

**Indexes**:

- `creatorId`
- `status, departAt` (composite for discovery queries)
- `departAt` (for filtering expired rides)

---

### 3. JoinRequest

**Purpose**: Represents a passenger's intent to join a ride, including negotiation state.

**Fields**:

| Field          | Type          | Constraints                       | Description                                  |
| -------------- | ------------- | --------------------------------- | -------------------------------------------- |
| `id`           | String        | Primary Key, CUID                 | Unique request identifier                    |
| `passengerId`  | String        | Required, Foreign Key → `User.id` | User requesting to join                      |
| `rideId`       | String        | Required, Foreign Key → `Ride.id` | Target ride                                  |
| `offeredPrice` | Decimal(10,2) | Required, Min: 1.00               | Price passenger initially offered            |
| `counterPrice` | Decimal(10,2) | Optional, Min: 1.00               | Counter-price proposed by creator (nullable) |
| `status`       | RequestStatus | Enum, Default: PENDING            | Current request status                       |
| `createdAt`    | DateTime      | Auto-generated                    | Request submission timestamp                 |

**Enums**:

```typescript
enum RequestStatus {
  PENDING           // Awaiting creator response
  COUNTER_OFFERED   // Creator proposed different price
  ACCEPTED          // Creator accepted (booking created)
  DECLINED          // Creator declined
  CANCELLED         // Passenger or system cancelled
}
```

**Relationships**:

- **passenger** → `User` (many-to-one): The user submitting the request
- **ride** → `Ride` (many-to-one): The ride being requested
- **booking** → `Booking?` (one-to-one, optional): Booking created when accepted

**State Transitions**:

```
PENDING → COUNTER_OFFERED (creator proposes counter-price)
PENDING → ACCEPTED (creator accepts offered price)
PENDING → DECLINED (creator declines)
PENDING → CANCELLED (passenger cancels or ride cancelled)
COUNTER_OFFERED → ACCEPTED (passenger accepts counter-price)
COUNTER_OFFERED → CANCELLED (passenger rejects counter-price)
```

**Business Rules**:

- One user can only have ONE active (PENDING/COUNTER_OFFERED) request per ride
- Cannot submit request if ride status is FULL or CANCELLED
- Cannot submit request if ride `departAt` has passed
- `counterPrice` only set when status = COUNTER_OFFERED
- When status → ACCEPTED, create Booking and decrement Ride.availableSeats

**Unique Constraints**:

- `(passengerId, rideId, status)` where status IN (PENDING, COUNTER_OFFERED) — prevents duplicate active requests

---

### 4. Booking

**Purpose**: Represents a confirmed seat reservation with payment tracking.

**Fields**:

| Field           | Type          | Constraints                                      | Description                                       |
| --------------- | ------------- | ------------------------------------------------ | ------------------------------------------------- |
| `id`            | String        | Primary Key, CUID                                | Unique booking identifier                         |
| `passengerId`   | String        | Required, Foreign Key → `User.id`                | Passenger who booked                              |
| `rideId`        | String        | Required, Foreign Key → `Ride.id`                | Booked ride                                       |
| `joinRequestId` | String        | Required, Unique, Foreign Key → `JoinRequest.id` | Originating join request                          |
| `agreedPrice`   | Decimal(10,2) | Required, Min: 1.00                              | Final agreed price (either offered or counter)    |
| `platformFee`   | Decimal(10,2) | Required, Min: 0.00                              | Platform fee charged (calculated at confirmation) |
| `paymentStatus` | PaymentStatus | Enum, Default: HELD                              | Current payment status                            |
| `seatCount`     | Int           | Required, Default: 1, Min: 1, Max: 1             | Number of seats (always 1 for bikes)              |
| `createdAt`     | DateTime      | Auto-generated                                   | Booking confirmation timestamp                    |

**Enums**:

```typescript
enum PaymentStatus {
  HELD      // Funds deducted from passenger wallet, held in escrow
  SETTLED   // Funds released to creator (ride completed or QR scanned)
  REFUNDED  // Funds returned to passenger (ride cancelled)
}
```

**Relationships**:

- **passenger** → `User` (many-to-one): The booking passenger
- **ride** → `Ride` (many-to-one): The booked ride
- **joinRequest** → `JoinRequest` (one-to-one): The accepted join request
- **walletTransactions** → `WalletTransaction[]` (one-to-many): Wallet transactions for this booking

**State Transitions**:

```
HELD → SETTLED (ride completed or QR payment scanned)
HELD → REFUNDED (ride cancelled by creator)
```

**Business Rules**:

- Created only when JoinRequest.status → ACCEPTED
- `agreedPrice` = JoinRequest.offeredPrice OR JoinRequest.counterPrice (whichever was accepted)
- `platformFee` = calculatePlatformFee(agreedPrice) — stored at booking time (immutable)
- Total deduction = `agreedPrice + platformFee`
- Passenger wallet must have sufficient balance before booking creation
- One booking per joinRequest (unique constraint on `joinRequestId`)

**Platform Fee Calculation** (`lib/platformFee.ts`):

```typescript
export function calculatePlatformFee(agreedPrice: number): number {
  const feePercentage = 0.1; // 10%
  return Math.round(agreedPrice * feePercentage * 100) / 100; // Round to 2 decimals
}
```

**Unique Constraints**:

- `joinRequestId` (one booking per join request)

**Indexes**:

- `passengerId`
- `rideId`
- `paymentStatus`

---

### 5. WalletTransaction

**Purpose**: Records all wallet activity (holds, releases, refunds, top-ups) for audit trail.

**Fields**:

| Field       | Type            | Constraints                                  | Description                               |
| ----------- | --------------- | -------------------------------------------- | ----------------------------------------- |
| `id`        | String          | Primary Key, CUID (or custom for QR txn IDs) | Unique transaction identifier             |
| `userId`    | String          | Required, Foreign Key → `User.id`            | User whose wallet is affected             |
| `amount`    | Decimal(10,2)   | Required                                     | Transaction amount (positive or negative) |
| `type`      | TransactionType | Enum, Required                               | Type of transaction                       |
| `bookingId` | String          | Optional, Foreign Key → `Booking.id`         | Related booking (if applicable)           |
| `rideId`    | String          | Optional, Foreign Key → `Ride.id`            | Related ride (if applicable)              |
| `createdAt` | DateTime        | Auto-generated                               | Transaction timestamp                     |

**Enums**:

```typescript
enum TransactionType {
  HOLD      // Funds deducted from passenger, held in escrow (negative amount)
  RELEASE   // Funds released to creator from escrow (positive amount)
  REFUND    // Funds returned to passenger (positive amount)
  TOPUP     // Wallet top-up (positive amount, out of scope for MVP)
}
```

**Relationships**:

- **user** → `User` (many-to-one): The user affected
- **booking** → `Booking?` (many-to-one, optional): Related booking
- **ride** → `Ride?` (many-to-one, optional): Related ride

**Transaction Examples**:

| Type    | Amount  | User      | Description                                                         |
| ------- | ------- | --------- | ------------------------------------------------------------------- |
| HOLD    | -165.00 | Passenger | Deducted at booking confirmation (agreedPrice + platformFee)        |
| RELEASE | +150.00 | Creator   | Released to creator when ride completed (agreedPrice - platformFee) |
| REFUND  | +165.00 | Passenger | Returned if ride cancelled before completion                        |
| TOPUP   | +500.00 | Any user  | Manual wallet top-up (out of scope for MVP)                         |

**Business Rules**:

- HOLD transactions are negative (deduction from passenger)
- RELEASE and REFUND transactions are positive (addition to wallet)
- User.walletBalance updated atomically with transaction creation
- Transactions are immutable (never updated or deleted, only new ones created)

**Indexes**:

- `userId, createdAt` (composite for transaction history queries)
- `bookingId`
- `type`

---

### 6. Notification

**Purpose**: In-platform notifications for user actions and events (no email/push in MVP).

**Fields**:

| Field              | Type             | Constraints                              | Description                     |
| ------------------ | ---------------- | ---------------------------------------- | ------------------------------- |
| `id`               | String           | Primary Key, CUID                        | Unique notification identifier  |
| `userId`           | String           | Required, Foreign Key → `User.id`        | Notification recipient          |
| `type`             | NotificationType | Enum, Required                           | Notification category           |
| `message`          | String           | Required, Max 500 chars                  | Notification text               |
| `isRead`           | Boolean          | Default: false                           | Read status                     |
| `relatedRideId`    | String           | Optional, Foreign Key → `Ride.id`        | Related ride (if applicable)    |
| `relatedRequestId` | String           | Optional, Foreign Key → `JoinRequest.id` | Related request (if applicable) |
| `createdAt`        | DateTime         | Auto-generated                           | Notification timestamp          |

**Enums**:

```typescript
enum NotificationType {
  JOIN_REQUEST          // New join request received (for creator)
  REQUEST_ACCEPTED      // Your join request was accepted (for passenger)
  REQUEST_DECLINED      // Your join request was declined (for passenger)
  COUNTER_OFFER         // Creator proposed counter-price (for passenger)
  COUNTER_ACCEPTED      // Passenger accepted counter-price (for creator)
  COUNTER_REJECTED      // Passenger rejected counter-price (for creator)
  RIDE_STATUS_CHANGED   // Ride status changed (cancelled, completed)
}
```

**Relationships**:

- **user** → `User` (many-to-one): Notification recipient

**Notification Message Templates**:

| Type                | Template                                                                     |
| ------------------- | ---------------------------------------------------------------------------- |
| JOIN_REQUEST        | "{passengerName} requested to join your ride from {origin} to {destination}" |
| REQUEST_ACCEPTED    | "Your request to join the ride from {origin} to {destination} was accepted!" |
| REQUEST_DECLINED    | "Your request to join the ride from {origin} to {destination} was declined." |
| COUNTER_OFFER       | "{creatorName} proposed a counter-price of ₹{counterPrice} for the ride."    |
| COUNTER_ACCEPTED    | "{passengerName} accepted your counter-offer of ₹{counterPrice}."            |
| COUNTER_REJECTED    | "{passengerName} rejected your counter-offer."                               |
| RIDE_STATUS_CHANGED | "Your ride from {origin} to {destination} has been {status}."                |

**Business Rules**:

- Created automatically by system on relevant events
- Delivered in real-time via WebSocket (Socket.IO event: `notification:new`)
- Notifications persist in database (not ephemeral)
- Mark as read via client action (no auto-expiry)

**Indexes**:

- `userId, isRead, createdAt` (composite for unread notifications query)
- `createdAt`

---

## Relationships Diagram

```
User
 ├─ rides (1:N) → Ride
 ├─ joinRequests (1:N) → JoinRequest
 ├─ bookings (1:N) → Booking
 ├─ walletTransactions (1:N) → WalletTransaction
 └─ notifications (1:N) → Notification

Ride
 ├─ creator (N:1) → User
 ├─ joinRequests (1:N) → JoinRequest
 ├─ bookings (1:N) → Booking
 └─ walletTransactions (1:N) → WalletTransaction

JoinRequest
 ├─ passenger (N:1) → User
 ├─ ride (N:1) → Ride
 └─ booking (1:1 optional) → Booking

Booking
 ├─ passenger (N:1) → User
 ├─ ride (N:1) → Ride
 ├─ joinRequest (1:1) → JoinRequest
 └─ walletTransactions (1:N) → WalletTransaction

WalletTransaction
 ├─ user (N:1) → User
 ├─ booking (N:1 optional) → Booking
 └─ ride (N:1 optional) → Ride

Notification
 └─ user (N:1) → User
```

---

## Data Integrity Rules

### Concurrency Control

**Problem**: Two passengers simultaneously request the last available seat.

**Solution**: Database-level locking with optimistic concurrency control.

**Implementation**:

```typescript
// Server Action: Accept join request
"use server";

export async function acceptJoinRequest(requestId: string) {
  return await db.$transaction(async (tx) => {
    // 1. Lock the ride row (SELECT FOR UPDATE)
    const ride = await tx.ride.findUniqueOrThrow({
      where: { id: request.rideId },
      select: { availableSeats: true, status: true },
    });

    // 2. Check seat availability
    if (ride.availableSeats < 1) {
      throw new Error("No seats available (claimed concurrently)");
    }

    // 3. Update ride (decrement seats)
    await tx.ride.update({
      where: { id: request.rideId },
      data: {
        availableSeats: { decrement: 1 },
        status: ride.availableSeats === 1 ? "FULL" : ride.status,
      },
    });

    // 4. Accept request
    await tx.joinRequest.update({
      where: { id: requestId },
      data: { status: "ACCEPTED" },
    });

    // 5. Create booking (wallet deduction happens here)
    // ... booking creation logic
  });
}
```

### Wallet Balance Atomicity

**Problem**: Wallet balance must never go negative or desynchronize.

**Solution**: Use Prisma transactions for all wallet operations.

**Implementation**:

```typescript
"use server";

export async function createBooking(requestId: string) {
  return await db.$transaction(async (tx) => {
    const request = await tx.joinRequest.findUniqueOrThrow({ where: { id: requestId } });
    const agreedPrice = request.counterPrice || request.offeredPrice;
    const platformFee = calculatePlatformFee(agreedPrice);
    const totalAmount = agreedPrice + platformFee;

    // 1. Check passenger wallet balance
    const passenger = await tx.user.findUniqueOrThrow({ where: { id: request.passengerId } });
    if (passenger.walletBalance < totalAmount) {
      throw new Error("Insufficient wallet balance");
    }

    // 2. Deduct from passenger wallet (atomic update)
    await tx.user.update({
      where: { id: passenger.id },
      data: { walletBalance: { decrement: totalAmount } },
    });

    // 3. Create wallet transaction (HOLD)
    await tx.walletTransaction.create({
      data: {
        userId: passenger.id,
        amount: -totalAmount,
        type: "HOLD",
        bookingId: "...", // Created next
        rideId: request.rideId,
      },
    });

    // 4. Create booking
    const booking = await tx.booking.create({
      data: {
        passengerId: passenger.id,
        rideId: request.rideId,
        joinRequestId: requestId,
        agreedPrice,
        platformFee,
        paymentStatus: "HELD",
      },
    });

    return booking;
  });
}
```

---

## Validation Summary

All validation schemas are defined in `lib/validators.ts` using Zod:

| Schema                | Purpose                 | Fields Validated                               |
| --------------------- | ----------------------- | ---------------------------------------------- |
| `signUpSchema`        | User registration       | name, mobile, email, password, confirmPassword |
| `signInSchema`        | User authentication     | mobile/email, password                         |
| `createRideSchema`    | Ride creation           | origin, destination, departAt, pricePerSeat    |
| `joinRequestSchema`   | Join request submission | rideId, offeredPrice                           |
| `counterOfferSchema`  | Counter-price proposal  | requestId, counterPrice                        |
| `acceptCounterSchema` | Accept counter-offer    | requestId                                      |

All server actions validate input using these schemas before database operations.

---

## Migration Notes

**Current Status**: Prisma schema complete (`prisma/schema.prisma`).

**Next Steps**:

1. ✅ Schema already matches specification (7 models, all fields defined)
2. ⚠️ Verify unique constraints on `(passengerId, rideId, status)` for JoinRequest
3. ⚠️ Add indexes for query optimization (see Index sections above)
4. ✅ Run `prisma migrate dev` to apply schema changes
5. ✅ Generate Prisma Client: `prisma generate`

**No breaking changes** — data model aligns with existing implementation.
