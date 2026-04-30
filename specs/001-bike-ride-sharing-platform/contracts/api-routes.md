# API Routes Specification

**Phase**: 1 (Design & Contracts)  
**Date**: 2026-03-31  
**Implementation**: Next.js 16 App Router with Server Actions

This document defines all API contracts for the bike ride-sharing platform, including Server Actions (primary) and API Routes (file operations, auth).

---

## Architecture Pattern

**Primary Approach**: **Server Actions** (`'use server'`) for all mutations and queries.  
**API Routes**: Only for file downloads (PDF invoices) and NextAuth handlers.

**Why Server Actions**:

- ✅ Type-safe end-to-end (TypeScript inference)
- ✅ No boilerplate API endpoint code
- ✅ Automatic serialization/deserialization
- ✅ Works with React Server Components + Client Components
- ✅ Simpler error handling (thrown errors propagate to client)

---

## Server Actions

All Server Actions are defined in `lib/actions/*.actions.ts` files.

### Authentication Actions (`lib/actions/auth.actions.ts`)

#### `signUp(data: SignUpInput): Promise<{ success: boolean; userId?: string; error?: string }>`

**Purpose**: Create a new user account.

**Input**:

```typescript
interface SignUpInput {
  name: string; // Min 2 chars
  mobile: string; // 10 digits, unique
  email?: string; // Optional, must be valid email format
  password: string; // Min 8 chars
  confirmPassword: string;
}
```

**Validation**: `signUpSchema` (Zod)

**Process**:

1. Validate input with Zod schema
2. Check if mobile already exists (409 Conflict)
3. Hash password with bcrypt (10 rounds)
4. Create user in database (Prisma)
5. Return success with userId

**Returns**:

```typescript
{
  success: true,
  userId: "clxyz123..."
}
```

**Errors**:

- `400 Bad Request`: Validation errors (Zod)
- `409 Conflict`: Mobile number already registered
- `500 Internal Server Error`: Database error

---

#### `signIn(data: SignInInput): Promise<{ success: boolean; session?: Session; error?: string }>`

**Purpose**: Authenticate user and create session.

**Input**:

```typescript
interface SignInInput {
  identifier: string; // Mobile number or email
  password: string;
}
```

**Validation**: `signInSchema` (Zod)

**Process**:

1. Find user by mobile or email
2. Verify password with bcrypt compare
3. Create session token (NextAuth)
4. Return session object

**Returns**:

```typescript
{
  success: true,
  session: {
    user: { id: "...", name: "...", email: "...", mobile: "..." },
    expires: "2026-04-30T..."
  }
}
```

**Errors**:

- `401 Unauthorized`: Invalid credentials
- `404 Not Found`: User not found

---

### Ride Actions (`lib/actions/ride.actions.ts`)

#### `createRide(data: CreateRideInput): Promise<Ride>`

**Purpose**: Create a new ride offer.

**Input**:

```typescript
interface CreateRideInput {
  origin: string; // Min 1 char
  destination: string; // Min 1 char
  departAt: string; // ISO 8601 datetime, must be future
  pricePerSeat: number; // Min 1.00 INR
}
```

**Validation**: `createRideSchema` (Zod)

**Process**:

1. Get authenticated user session (or throw 401)
2. Validate input
3. Verify `departAt` is in the future
4. Create ride with `totalSeats: 1`, `availableSeats: 1`, `status: OPEN`
5. Emit Socket.IO event: `ride:new`
6. Revalidate path: `/find-ride`
7. Return created ride

**Returns**: `Ride` object (Prisma type)

**Errors**:

- `401 Unauthorized`: Not authenticated
- `400 Bad Request`: Validation errors (past departAt, invalid price)

---

#### `searchRides(filters: RideFilters): Promise<Ride[]>`

**Purpose**: Search and filter available rides.

**Input**:

```typescript
interface RideFilters {
  origin?: string; // Partial match (case-insensitive)
  destination?: string; // Partial match (case-insensitive)
  date?: string; // ISO date (YYYY-MM-DD), matches departAt date
  minPrice?: number;
  maxPrice?: number;
}
```

**Process**:

1. Build Prisma query with filters
2. Filter: `status: OPEN`, `availableSeats > 0`, `departAt >= now()`
3. Order by: `departAt ASC`
4. Return matching rides with creator info

**Returns**: `Ride[]` with `creator` relation

**Query Example**:

```typescript
prisma.ride.findMany({
  where: {
    status: "OPEN",
    availableSeats: { gt: 0 },
    departAt: { gte: new Date() },
    origin: { contains: filters.origin, mode: "insensitive" },
    destination: { contains: filters.destination, mode: "insensitive" },
    pricePerSeat: {
      gte: filters.minPrice,
      lte: filters.maxPrice,
    },
  },
  include: { creator: { select: { id: true, name: true } } },
  orderBy: { departAt: "asc" },
});
```

---

#### `getRideById(rideId: string): Promise<RideDetail>`

**Purpose**: Get detailed ride information including join requests.

**Process**:

1. Validate authenticated (if not creator, hide private info)
2. Fetch ride with relations: creator, joinRequests, bookings
3. Return ride with nested data

**Returns**:

```typescript
interface RideDetail {
  id: string;
  origin: string;
  destination: string;
  departAt: Date;
  totalSeats: number;
  availableSeats: number;
  pricePerSeat: number;
  status: RideStatus;
  createdAt: Date;
  creator: { id: string; name: string; mobile?: string };
  joinRequests: JoinRequest[]; // Only if user is creator
  bookings: Booking[]; // Only if user is creator or passenger
}
```

**Errors**:

- `404 Not Found`: Ride doesn't exist
- `403 Forbidden`: Private info requested by non-authorized user

---

### Join Request Actions (`lib/actions/request.actions.ts`)

#### `submitJoinRequest(data: JoinRequestInput): Promise<JoinRequest>`

**Purpose**: Passenger submits request to join a ride.

**Input**:

```typescript
interface JoinRequestInput {
  rideId: string;
  offeredPrice: number; // Min 1.00
}
```

**Process**:

1. Get authenticated user (passenger)
2. Verify ride exists and status = OPEN
3. Check no duplicate active request (PENDING/COUNTER_OFFERED)
4. Create join request with status: PENDING
5. Emit Socket.IO event: `request:new` (to creator room)
6. Create notification for creator
7. Return join request

**Returns**: `JoinRequest` object

**Errors**:

- `400 Bad Request`: Duplicate active request exists
- `404 Not Found`: Ride not found
- `409 Conflict`: Ride is FULL or CANCELLED

---

#### `acceptJoinRequest(requestId: string): Promise<Booking>`

**Purpose**: Creator accepts a join request, creates booking.

**Process** (inside Prisma transaction):

1. Verify user is ride creator
2. Lock ride row (SELECT FOR UPDATE)
3. Check availableSeats > 0 (prevent race condition)
4. Determine agreedPrice (offeredPrice or counterPrice)
5. Calculate platformFee
6. Check passenger wallet balance >= agreedPrice + platformFee
7. Deduct from passenger wallet (HOLD transaction)
8. Update joinRequest status: ACCEPTED
9. Decrement ride availableSeats
10. Create booking with paymentStatus: HELD
11. Emit Socket.IO events: `request:updated`, `wallet:update`
12. Create notifications (passenger: REQUEST_ACCEPTED)
13. Return booking

**Returns**: `Booking` object

**Errors**:

- `403 Forbidden`: Not the ride creator
- `400 Bad Request`: No seats available (concurrent claim)
- `402 Payment Required`: Insufficient wallet balance

---

#### `declineJoinRequest(requestId: string): Promise<{ success: boolean }>`

**Purpose**: Creator declines a join request.

**Process**:

1. Verify user is ride creator
2. Update joinRequest status: DECLINED
3. Emit Socket.IO event: `request:updated`
4. Create notification (passenger: REQUEST_DECLINED)
5. Return success

---

#### `proposeCounterPrice(requestId: string, counterPrice: number): Promise<JoinRequest>`

**Purpose**: Creator proposes a different price.

**Process**:

1. Verify user is ride creator
2. Update joinRequest: status = COUNTER_OFFERED, counterPrice = value
3. Emit Socket.IO event: `request:updated`
4. Create notification (passenger: COUNTER_OFFER)
5. Return updated request

**Returns**: `JoinRequest` with counterPrice

---

#### `acceptCounterOffer(requestId: string): Promise<Booking>`

**Purpose**: Passenger accepts creator's counter-price.

**Process**: Same as `acceptJoinRequest` but uses counterPrice as agreedPrice

---

#### `rejectCounterOffer(requestId: string): Promise<{ success: boolean }>`

**Purpose**: Passenger rejects creator's counter-price.

**Process**:

1. Update joinRequest status: CANCELLED
2. Emit Socket.IO event: `request:updated`
3. Create notification (creator: COUNTER_REJECTED)
4. Return success

---

### Wallet Actions (`lib/actions/wallet.actions.ts`)

#### `getWalletBalance(): Promise<{ balance: number; transactions: WalletTransaction[] }>`

**Purpose**: Get current wallet balance and transaction history.

**Process**:

1. Get authenticated user
2. Fetch user.walletBalance
3. Fetch walletTransactions (last 50, ordered by createdAt DESC)
4. Return data

**Returns**:

```typescript
{
  balance: 1040.00,
  transactions: [
    { id: "...", amount: -165.00, type: "HOLD", createdAt: "...", ... },
    { id: "...", amount: 500.00, type: "TOPUP", createdAt: "...", ... }
  ]
}
```

---

#### `generatePaymentQR(bookingId: string): Promise<string>`

**Purpose**: Generate QR code for offline payment (creator side).

**Process**:

1. Verify user is ride creator for this booking
2. Fetch booking details
3. Generate unique transaction ID
4. Create QR payload with signature
5. Generate QR data URL with qrcode library
6. Return data URL

**Returns**: `"data:image/png;base64,..."`

**Security**: HMAC signature prevents tampering, 15-minute expiry

---

#### `scanPaymentQR(qrData: string): Promise<{ success: boolean }>`

**Purpose**: Passenger scans QR to settle offline payment.

**Process**:

1. Parse QR data JSON
2. Verify HMAC signature (prevent tampering)
3. Check timestamp validity (<15 minutes old)
4. Check duplicate scan (transaction ID exists)
5. Update booking paymentStatus: SETTLED
6. Create wallet transaction (RELEASE to creator)
7. Emit Socket.IO event: `wallet:update`
8. Return success

**Returns**:

```typescript
{
  success: true;
}
```

**Errors**:

- `400 Bad Request`: Invalid QR format, expired, or tampered
- `409 Conflict`: Payment already recorded (duplicate scan)

---

### Invoice Actions (`lib/actions/invoice.actions.ts`)

#### `getInvoiceData(bookingId: string): Promise<InvoiceData>`

**Purpose**: Fetch invoice data for display (internal, used by PDF generator).

**Process**:

1. Verify user is passenger or creator of the ride
2. Fetch booking with relations: ride, passenger, creator
3. Return formatted data

**Returns**: `InvoiceData` object with all invoice fields

**Errors**:

- `403 Forbidden`: User is not authorized to view this invoice
- `404 Not Found`: Booking not found

---

## API Routes

### Authentication Route (`app/api/auth/[...nextauth]/route.ts`)

**Purpose**: NextAuth authentication endpoints (handled by NextAuth).

**Endpoints**:

- `GET /api/auth/session` — Get current session
- `POST /api/auth/signin` — Sign in (NextAuth form)
- `GET /api/auth/signout` — Sign out
- `GET /api/auth/csrf` — CSRF token

**Implementation**: Uses NextAuth 5 with Prisma adapter.

---

### Invoice Download Route (`app/api/invoice/[bookingId]/route.ts`)

**Method**: `GET`

**Purpose**: Generate and download PDF invoice.

**URL**: `/api/invoice/{bookingId}`

**Headers**: Requires authentication (session cookie)

**Process**:

1. Await `params` (Next.js 16 async pattern)
2. Verify authentication
3. Fetch booking with relations
4. Verify user authorization (passenger or creator)
5. Render PDF with @react-pdf/renderer
6. Stream PDF to client

**Response**:

```
HTTP/1.1 200 OK
Content-Type: application/pdf
Content-Disposition: attachment; filename="invoice-{bookingId}.pdf"

<PDF binary stream>
```

**Errors**:

- `401 Unauthorized`: Not authenticated
- `403 Forbidden`: Not authorized to download this invoice
- `404 Not Found`: Booking not found

---

## Error Handling

All Server Actions follow this pattern:

```typescript
"use server";

export async function exampleAction(data: Input) {
  try {
    // Validate input
    const validated = schema.parse(data);

    // Get session
    const session = await getSession();
    if (!session) throw new Error("Unauthorized");

    // Business logic
    const result = await db.model.create({ data: validated });

    // Emit Socket.IO events
    global.io?.emit("event:name", result);

    // Revalidate paths
    revalidatePath("/some-path");

    return result;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: error.errors[0].message };
    }
    if (error.message === "Unauthorized") {
      return { error: error.message, code: 401 };
    }
    console.error("Action error:", error);
    return { error: "Internal server error", code: 500 };
  }
}
```

Client-side error handling:

```tsx
const result = await exampleAction(data);
if ("error" in result) {
  // Show error toast or message
  toast.error(result.error);
} else {
  // Success
  toast.success("Action completed!");
}
```

---

## Type Exports

All input/output types are exported from `lib/actions/*.actions.ts`:

```typescript
// Export from auth.actions.ts
export type { SignUpInput, SignInInput };

// Export from ride.actions.ts
export type { CreateRideInput, RideFilters, RideDetail };

// Export from request.actions.ts
export type { JoinRequestInput };

// Export from wallet.actions.ts
export type { WalletData };
```

Client components import these types for form data and responses.

---

## Rate Limiting (Future)

**MVP**: No rate limiting implemented (trust model for initial launch).

**Production Consideration**:

- Implement rate limiting middleware for Server Actions
- Use Redis or in-memory cache to track request counts
- Limits: 10 requests/minute per user for mutations
