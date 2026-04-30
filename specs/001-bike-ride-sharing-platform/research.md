# Research Findings: Bike Ride-Sharing Platform

**Phase**: 0 (Research & Investigation)  
**Date**: 2026-03-31  
**Plan**: [plan.md](plan.md)

This document consolidates research findings for implementation decisions, answering all "NEEDS CLARIFICATION" items from the planning phase.

---

## Research Task 1: Banani Design System Theme Customization with shadcn UI

### Decision

Customize shadcn UI using **CSS custom properties (CSS variables)** defined in `globals.css` and component-level overrides via `className` prop. Use Tailwind CSS v4's native CSS variable support with explicit Banani hex values.

### Rationale

- CSS variables enable global theme changes without modifying component source
- shadcn components accept className prop for style overrides via Tailwind utilities
- Tailwind v4 supports CSS variables natively (`bg-[--color-primary]` or `bg-[#2563EB]`)
- Maintains Radix accessibility (no DOM structure changes, only styling)
- Future shadcn updates won't break custom theme

### Implementation Strategy

**Step 1: Define Banani CSS Variables** (in `app/globals.css`):

```css
@layer base {
  :root {
    /* Banani Blue Minimal Theme */
    --color-primary: #2563eb;
    --color-background: #f9fafb;
    --color-card: #ffffff;
    --color-foreground: #111827;
    --color-muted-foreground: #6b7280;
    --color-border: #e5e7eb;
    --color-success: #10b981;
    --color-destructive: #ef4444;
    --color-accent: #f59e0b;
    --color-active-bg: #eff6ff;
    --color-active-text: #2563eb;

    /* Spacing */
    --radius-sm: 6px;
    --radius-md: 8px;
    --radius-lg: 12px;
    --radius-xl: 12px;
  }
}
```

**Step 2: Component-Level Overrides** (example: Sidebar):

```tsx
// components/shared/Sidebar.tsx
<nav className="flex flex-col gap-2 p-6">
  <Link
    href="/dashboard"
    className={cn(
      "flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-sm transition-colors",
      isActive
        ? "bg-[#EFF6FF] text-[#2563EB]" // Banani active state
        : "text-[#4B5563] hover:bg-[#F3F4F6]", // Banani inactive state
    )}
  >
    <LayoutDashboard className="w-5 h-5" />
    Dashboard
  </Link>
</nav>
```

**Step 3: Typography Scale**:

```css
/* globals.css */
body {
  font-family: "Inter", system-ui, sans-serif;
  font-size: 15px;
  line-height: 1.5;
  color: var(--color-foreground);
  background-color: var(--color-background);
}

h1 {
  font-size: 24px;
  font-weight: 700;
}
h2 {
  font-size: 20px;
  font-weight: 600;
}
h3 {
  font-size: 18px;
  font-weight: 600;
}
label {
  font-size: 14px;
  font-weight: 500;
}
```

### Alternatives Considered

- ❌ **Forking shadcn components**: Difficult to maintain, breaks update path
- ❌ **Using Tailwind theme config**: Requires updating all component utilities, less flexible
- ✅ **CSS variables + className overrides**: Best balance of flexibility and maintainability

### Accessibility Verification Checklist

- [ ] Color contrast ratios meet WCAG 2.1 AA (4.5:1 for text)
- [ ] Focus states visible on all interactive elements
- [ ] Active states distinguishable from inactive (color + background)
- [ ] No reliance on color alone (use icons + text labels)
- [ ] Test with screen reader (NVDA/JAWS)

---

## Research Task 2: Next.js 16 Async Component Patterns & Breaking Changes

### Decision

**Always await** `params` and `searchParams` in Server Components. Use async Server Components for data fetching. Document migration from legacy synchronous API usage.

### Rationale

- Next.js 16 made `params` and `searchParams` return `Promise<>` to enable partial prerendering
- Synchronous access deprecated and will break in future versions
- Async Server Components enable parallel data fetching and streaming
- Error boundaries handle async failures gracefully

### Implementation Patterns

**Pattern 1: Dynamic Route with Params** (`app/(dashboard)/find-ride/[rideId]/page.tsx`):

```tsx
interface RideDetailPageProps {
  params: Promise<{ rideId: string }>;
}

export default async function RideDetailPage({ params }: RideDetailPageProps) {
  const { rideId } = await params; // ✅ MUST await

  // Parallel data fetching
  const [ride, joinRequests] = await Promise.all([
    getRideById(rideId),
    getJoinRequestsByRide(rideId),
  ]);

  return <RideDetailClient ride={ride} requests={joinRequests} />;
}
```

**Pattern 2: Search Params** (`app/(dashboard)/find-ride/page.tsx`):

```tsx
interface FindRidePageProps {
  searchParams: Promise<{ origin?: string; destination?: string; date?: string }>;
}

export default async function FindRidePage({ searchParams }: FindRidePageProps) {
  const filters = await searchParams; // ✅ MUST await

  const rides = await searchRides({
    origin: filters.origin,
    destination: filters.destination,
    date: filters.date ? new Date(filters.date) : undefined,
  });

  return (
    <Suspense fallback={<RideListSkeleton />}>
      <RideList rides={rides} />
    </Suspense>
  );
}
```

**Pattern 3: Nested Layouts with Streaming**:

```tsx
// app/(dashboard)/layout.tsx
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession(); // Fetch auth once at layout level

  if (!session) redirect("/sign-in");

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <Navbar user={session.user} />
        <main className="p-8">
          <Suspense fallback={<LoadingSpinner />}>{children}</Suspense>
        </main>
        <Footer />
      </div>
    </div>
  );
}
```

**Pattern 4: Error Boundaries for Async Failures**:

```tsx
// app/(dashboard)/find-ride/error.tsx
"use client";

export default function FindRideError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h2>Failed to load rides</h2>
      <p>{error.message}</p>
      <button onClick={reset}>Try again</button>
    </div>
  );
}
```

### Deprecation Notices from Next.js 16

- ❌ **Removed**: `next/legacy/image` → Use `next/image` with new API
- ❌ **Removed**: Pages Router `getServerSideProps` patterns (App Router only)
- ⚠️ **Deprecated**: Synchronous `cookies()` → `await cookies()`
- ⚠️ **Deprecated**: Synchronous `headers()` → `await headers()`

### Migration Checklist

- [ ] All `params` accesses use `await params`
- [ ] All `searchParams` accesses use `await searchParams`
- [ ] No synchronous `cookies()` or `headers()` calls
- [ ] Error boundaries in place for async component failures
- [ ] Suspense boundaries for streaming
- [ ] Loading states with loading.tsx files

---

## Research Task 3: Socket.IO Integration with Next.js 16 App Router

### Decision

Use **custom Node.js server** (`server.ts`) with Socket.IO attached to HTTP server. Client uses React hook (`useSocket`) for connection management and event handling. Zustand stores WebSocket connection state.

### Rationale

- Next.js standalone server doesn't expose HTTP server for Socket.IO
- Custom server (`tsx server.ts`) provides full control over Socket.IO lifecycle
- React hook pattern centralizes connection logic and cleanup
- Zustand tracks connection state (connected/disconnected/reconnecting)
- Event-driven architecture separates concerns (socket events → state updates)

### Implementation Architecture

**Server Setup** (`server.ts`):

```typescript
import { createServer } from "node:http";
import { Server as SocketIOServer } from "socket.io";
import next from "next";

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = 3000;

const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(handler);

  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: dev ? "http://localhost:3000" : process.env.NEXT_PUBLIC_URL,
      credentials: true,
    },
  });

  // Socket.IO event handlers
  io.on("connection", (socket) => {
    console.log(`Client connected: ${socket.id}`);

    // Join user-specific room
    socket.on("auth:join", (userId: string) => {
      socket.join(`user:${userId}`);
      console.log(`User ${userId} joined their room`);
    });

    socket.on("disconnect", () => {
      console.log(`Client disconnected: ${socket.id}`);
    });
  });

  // Emit events from server actions
  global.io = io; // Make io available globally

  httpServer.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
```

**Client Hook** (`hooks/useSocket.ts`):

```typescript
"use client";

import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { useAuthStore } from "@/stores/useAuthStore";

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);
  const userId = useAuthStore((state) => state.user?.id);

  useEffect(() => {
    if (!userId) return;

    // Initialize socket connection
    socketRef.current = io({
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    const socket = socketRef.current;

    // Connection handlers
    socket.on("connect", () => {
      console.log("Socket connected");
      socket.emit("auth:join", userId); // Join user room
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected");
    });

    // Event listeners
    socket.on("ride:new", (ride) => {
      // Update ride store
    });

    socket.on("notification:new", (notification) => {
      // Update notification store
    });

    socket.on("wallet:update", (balance) => {
      // Update auth store wallet balance
    });

    // Cleanup
    return () => {
      socket.disconnect();
    };
  }, [userId]);

  return socketRef.current;
}
```

**Event Contracts** (Socket.IO):

| Event Name         | Direction       | Payload                 | Description               |
| ------------------ | --------------- | ----------------------- | ------------------------- |
| `auth:join`        | Client → Server | `userId: string`        | Join user-specific room   |
| `ride:new`         | Server → Client | `Ride` object           | New ride created          |
| `ride:updated`     | Server → Client | `{ rideId, changes }`   | Ride details changed      |
| `request:new`      | Server → Client | `JoinRequest` object    | New join request received |
| `request:updated`  | Server → Client | `{ requestId, status }` | Request status changed    |
| `notification:new` | Server → Client | `Notification` object   | New notification          |
| `wallet:update`    | Server → Client | `{ balance: Decimal }`  | Wallet balance changed    |

**Emitting from Server Actions** (`lib/actions/ride.actions.ts`):

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

export async function createRide(data: CreateRideInput) {
  const ride = await db.ride.create({ data });

  // Emit socket event to all connected clients
  if (global.io) {
    global.io.emit("ride:new", ride);
  }

  revalidatePath("/find-ride");
  return ride;
}
```

### Alternatives Considered

- ❌ **Polling**: High server load, not real-time, poor UX
- ❌ **Server-Sent Events (SSE)**: Unidirectional only, no client → server events
- ✅ **Socket.IO**: Bidirectional, reconnection logic, room support, widely adopted

### Connection State Management

Store connection status in Zustand `useUIStore`:

```typescript
// stores/useUIStore.ts
interface UIState {
  socketConnected: boolean;
  setSocketConnected: (connected: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  socketConnected: false,
  setSocketConnected: (connected) => set({ socketConnected: connected }),
}));
```

---

## Research Task 4: Form Validation with On-Blur + Real-Time Correction

### Decision

**Controlled forms with Zod validation** via custom `useFormValidation` hook. Validate on blur, track error state per field, re-validate in real-time once error shown. No React Hook Form dependency.

### Rationale

- Zod already installed for runtime validation
- Custom hook provides fine-grained control over validation timing
- Lightweight solution without additional dependencies
- Integrates seamlessly with Server Actions
- Accessibility support via aria-describedby

### Implementation Pattern

**Custom Hook** (`hooks/useFormValidation.ts`):

```typescript
"use client";

import { useState, useCallback } from "react";
import { z } from "zod";

export function useFormValidation<T extends z.ZodSchema>(schema: T) {
  const [values, setValues] = useState<z.infer<T>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Set<string>>(new Set());

  const validateField = useCallback(
    (field: string, value: any) => {
      try {
        schema.shape[field].parse(value);
        setErrors((prev) => {
          const next = { ...prev };
          delete next[field];
          return next;
        });
        return true;
      } catch (err) {
        if (err instanceof z.ZodError) {
          setErrors((prev) => ({ ...prev, [field]: err.errors[0].message }));
        }
        return false;
      }
    },
    [schema],
  );

  const handleBlur = useCallback(
    (field: string) => {
      setTouched((prev) => new Set(prev).add(field));
      validateField(field, values[field]);
    },
    [values, validateField],
  );

  const handleChange = useCallback(
    (field: string, value: any) => {
      setValues((prev) => ({ ...prev, [field]: value }));

      // Real-time validation if field was touched (has error shown)
      if (touched.has(field)) {
        validateField(field, value);
      }
    },
    [touched, validateField],
  );

  const validateAll = useCallback(() => {
    try {
      schema.parse(values);
      setErrors({});
      return true;
    } catch (err) {
      if (err instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        err.errors.forEach((e) => {
          if (e.path[0]) {
            newErrors[e.path[0].toString()] = e.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  }, [schema, values]);

  return {
    values,
    errors,
    handleBlur,
    handleChange,
    validateAll,
    setValues,
  };
}
```

**Usage Example** (Sign-Up Form):

```tsx
"use client";

import { useFormValidation } from "@/hooks/useFormValidation";
import { signUpSchema } from "@/lib/validators";

export function SignUpForm() {
  const { values, errors, handleBlur, handleChange, validateAll } = useFormValidation(signUpSchema);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateAll()) {
      return; // Show all validation errors
    }

    await signUpAction(values);
  };

  return (
    <form onSubmit={onSubmit}>
      <div>
        <label htmlFor="name">Full Name</label>
        <input
          id="name"
          value={values.name || ""}
          onChange={(e) => handleChange("name", e.target.value)}
          onBlur={() => handleBlur("name")}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
        />
        {errors.name && (
          <p id="name-error" className="text-red-500 text-sm mt-1">
            {errors.name}
          </p>
        )}
      </div>
      {/* More fields... */}
      <button type="submit">Create Account</button>
    </form>
  );
}
```

**Validation Schemas** (`lib/validators.ts`):

```typescript
import { z } from "zod";

export const signUpSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    mobile: z.string().regex(/^[0-9]{10}$/, "Please enter a valid 10-digit mobile number"),
    email: z.string().email("Please enter a valid email address").optional(),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const createRideSchema = z.object({
  origin: z.string().min(1, "Pick-up location is required"),
  destination: z.string().min(1, "Drop-off location is required"),
  departAt: z.string().min(1, "Departure date & time is required"),
  pricePerSeat: z.number().min(1, "Price must be at least ₹1"),
});
```

### Accessibility Implementation

- ✅ `aria-invalid="true"` on inputs with errors
- ✅ `aria-describedby` links input to error message
- ✅ Error messages have unique IDs (`${field}-error`)
- ✅ Screen readers announce errors immediately

---

## Research Task 5: QR Code Generation & Scanning for Offline Payments

### Decision

**Transaction-based QR codes** with unique transaction ID, timestamp, and signature. Use `qrcode` for generation (server-side), `jsqr` for scanning (client-side with WebRTC camera). Implement timestamp validation to prevent replay attacks.

### Rationale

- Unique transaction IDs prevent QR code reuse
- Timestamp validation limits QR code validity window (e.g., 15 minutes)
- Signature (HMAC) prevents tampering
- WebRTC camera access works on modern browsers (mobile + desktop)
- Fallback to manual transaction ID entry if camera unavailable

### QR Code Data Schema

**QR Payload Structure**:

```json
{
  "txnId": "txn_abc123xyz789",
  "bookingId": "booking_def456",
  "amount": "150.00",
  "timestamp": 1711891200000,
  "signature": "sha256_hmac_signature"
}
```

**Signature Generation** (Server-side):

```typescript
import crypto from "crypto";

function generateQRPayload(booking: Booking) {
  const txnId = `txn_${crypto.randomUUID()}`;
  const timestamp = Date.now();

  const data = {
    txnId,
    bookingId: booking.id,
    amount: booking.agreedPrice.toString(),
    timestamp,
  };

  // Generate HMAC signature
  const secret = process.env.QR_SECRET!;
  const message = JSON.stringify(data);
  const signature = crypto.createHmac("sha256", secret).update(message).digest("hex");

  return JSON.stringify({ ...data, signature });
}
```

**QR Code Generation** (Server Action):

```typescript
"use server";

import QRCode from "qrcode";

export async function generatePaymentQR(bookingId: string) {
  const booking = await db.booking.findUnique({ where: { id: bookingId } });
  if (!booking) throw new Error("Booking not found");

  const payload = generateQRPayload(booking);
  const qrDataUrl = await QRCode.toDataURL(payload, {
    width: 300,
    margin: 2,
    color: { dark: "#2563EB", light: "#FFFFFF" },
  });

  return qrDataUrl; // Return data URL for <img> src
}
```

**QR Code Scanning** (Client Component):

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";

export function QRScanner({ onScan }: { onScan: (data: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" }, // Use back camera on mobile
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          scanQR();
        }
      } catch (err) {
        setError("Camera access denied. Please enable camera permissions.");
      }
    };

    const scanQR = () => {
      if (!videoRef.current) return;

      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d")!;
      const video = videoRef.current;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const scan = () => {
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, canvas.width, canvas.height);

          if (code) {
            onScan(code.data); // Scanned successfully
            return;
          }
        }

        requestAnimationFrame(scan); // Continue scanning
      };

      scan();
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [onScan]);

  if (error) {
    return <div className="text-destructive">{error}</div>;
  }

  return <video ref={videoRef} className="w-full max-w-sm rounded-lg border" playsInline />;
}
```

**Validation & Settlement** (Server Action):

```typescript
"use server";

import crypto from "crypto";

export async function settleQRPayment(qrData: string) {
  let payload;
  try {
    payload = JSON.parse(qrData);
  } catch {
    throw new Error("Invalid QR code format");
  }

  // Verify signature
  const { signature, ...data } = payload;
  const secret = process.env.QR_SECRET!;
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(JSON.stringify(data))
    .digest("hex");

  if (signature !== expectedSignature) {
    throw new Error("QR code signature invalid (tampered)");
  }

  // Verify timestamp (15-minute validity window)
  const now = Date.now();
  const qrAge = now - payload.timestamp;
  if (qrAge > 15 * 60 * 1000) {
    throw new Error("QR code expired (valid for 15 minutes)");
  }

  // Check for duplicate scan
  const existingTxn = await db.walletTransaction.findUnique({
    where: { id: payload.txnId },
  });
  if (existingTxn) {
    throw new Error("This payment has already been recorded");
  }

  // Mark booking as settled
  await db.booking.update({
    where: { id: payload.bookingId },
    data: { paymentStatus: "SETTLED" },
  });

  // Create transaction record
  await db.walletTransaction.create({
    data: {
      id: payload.txnId,
      userId: "...", // From booking
      amount: parseFloat(payload.amount),
      type: "RELEASE",
      bookingId: payload.bookingId,
    },
  });

  return { success: true };
}
```

### Security Measures

- ✅ Unique transaction ID per QR code
- ✅ HMAC signature prevents tampering
- ✅ Timestamp validation (15-minute expiry)
- ✅ Duplicate scan detection (check transaction ID)
- ✅ Server-side validation only (client cannot forge)

### Fallback Strategy

If camera unavailable (desktop without webcam, permissions denied):

- Show manual entry option: "Enter Transaction ID manually"
- User types transaction ID from QR code
- Same server-side validation applies

---

## Research Task 6: PDF Invoice Generation with @react-pdf/renderer

### Decision

Use **@react-pdf/renderer** components to define invoice template as React components. Generate PDF in API route (`/api/invoice/[bookingId]`) and stream to client as downloadable file.

### Rationale

- @react-pdf/renderer allows React component-based PDF design
- Server-side generation ensures security (no client manipulation)
- Streaming response enables direct download without storing files
- Component structure makes styling and layout easier than raw PDF libraries

### Invoice Template Structure

**Invoice Component** (`lib/invoice/InvoiceDocument.tsx`):

```tsx
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

interface InvoiceProps {
  booking: Booking & { ride: Ride; passenger: User };
  platformFee: number;
}

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 11,
    fontFamily: "Helvetica",
  },
  header: {
    marginBottom: 20,
    borderBottom: "2px solid #2563EB",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2563EB",
    marginBottom: 10,
  },
  section: {
    marginTop: 15,
    marginBottom: 15,
  },
  label: {
    fontSize: 9,
    color: "#6B7280",
    marginBottom: 4,
  },
  value: {
    fontSize: 11,
    color: "#111827",
    fontWeight: "medium",
  },
  table: {
    marginTop: 20,
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1px solid #E5E7EB",
    paddingVertical: 8,
  },
  tableHeader: {
    backgroundColor: "#F9FAFB",
    fontWeight: "bold",
  },
  col1: { width: "50%" },
  col2: { width: "30%", textAlign: "right" },
  col3: { width: "20%", textAlign: "right" },
  total: {
    marginTop: 10,
    paddingTop: 10,
    borderTop: "2px solid #111827",
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 14,
    fontWeight: "bold",
  },
  footer: {
    marginTop: 40,
    paddingTop: 20,
    borderTop: "1px solid #E5E7EB",
    fontSize: 9,
    color: "#6B7280",
    textAlign: "center",
  },
});

export function InvoiceDocument({ booking, platformFee }: InvoiceProps) {
  const total = booking.agreedPrice;
  const basePrice = total - platformFee;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>BikeShare</Text>
          <Text style={styles.value}>Ride Invoice</Text>
        </View>

        {/* Invoice Details */}
        <View style={styles.section}>
          <Text style={styles.label}>INVOICE NUMBER</Text>
          <Text style={styles.value}>INV-{booking.id.substring(0, 8).toUpperCase()}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>DATE</Text>
          <Text style={styles.value}>{new Date(booking.createdAt).toLocaleDateString()}</Text>
        </View>

        {/* Passenger Info */}
        <View style={styles.section}>
          <Text style={styles.label}>PASSENGER</Text>
          <Text style={styles.value}>{booking.passenger.name}</Text>
          <Text style={styles.value}>{booking.passenger.email || booking.passenger.mobile}</Text>
        </View>

        {/* Ride Details */}
        <View style={styles.section}>
          <Text style={styles.label}>ROUTE</Text>
          <Text style={styles.value}>
            {booking.ride.origin} → {booking.ride.destination}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>DEPARTURE</Text>
          <Text style={styles.value}>{new Date(booking.ride.departAt).toLocaleString()}</Text>
        </View>

        {/* Price Breakdown */}
        <View style={styles.table}>
          <View style={[styles.tableRow, styles.tableHeader]}>
            <Text style={styles.col1}>Description</Text>
            <Text style={styles.col2}>Quantity</Text>
            <Text style={styles.col3}>Amount</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={styles.col1}>Ride Fare</Text>
            <Text style={styles.col2}>1 seat</Text>
            <Text style={styles.col3}>₹{basePrice.toFixed(2)}</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={styles.col1}>Platform Fee (10%)</Text>
            <Text style={styles.col2}>-</Text>
            <Text style={styles.col3}>₹{platformFee.toFixed(2)}</Text>
          </View>

          <View style={styles.total}>
            <Text>Total Amount</Text>
            <Text>₹{total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Thank you for using BikeShare!</Text>
          <Text>For support, contact support@bikeshare.com</Text>
        </View>
      </Page>
    </Document>
  );
}
```

**API Route** (`app/api/invoice/[bookingId]/route.ts`):

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { renderToStream } from '@react-pdf/renderer';
import { InvoiceDocument } from '@/lib/invoice/InvoiceDocument';
import { db } from '@/lib/db';
import { getSession } from '@/lib/session';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> }
) {
  const { bookingId } = await params;
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Fetch booking with relations
  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: {
      ride: true,
      passenger: true
    }
  });

  if (!booking) {
    return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
  }

  // Verify user owns the booking
  if (booking.passengerId !== session.userId && booking.ride.creatorId !== session.userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Generate PDF
  const stream = await renderToStream(
    <InvoiceDocument booking={booking} platformFee={booking.platformFee} />
  );

  // Stream PDF to client
  return new NextResponse(stream as any, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="invoice-${bookingId}.pdf"`
    }
  });
}
```

**Client-Side Download Trigger**:

```tsx
"use client";

export function DownloadInvoiceButton({ bookingId }: { bookingId: string }) {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/invoice/${bookingId}`);
      const blob = await response.blob();

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${bookingId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to download invoice:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button onClick={handleDownload} disabled={loading}>
      {loading ? "Generating..." : "Download Invoice"}
    </button>
  );
}
```

### Alternatives Considered

- ❌ **HTML-to-PDF (Puppeteer)**: Heavy dependency, slower generation
- ❌ **Third-party APIs**: External dependency, cost, data privacy concerns
- ✅ **@react-pdf/renderer**: React-based, no external deps, full control

---

## Research Task 7: Empty State & Loading State Patterns

### Decision

Create **reusable EmptyState component** with props for icon, heading, subtext, and action. Use **Suspense boundaries** with loading.tsx files for route-level loading states. Skeleton loaders for component-level async data.

### Rationale

- Consistent UX across all empty states
- Suspense boundaries enable streaming and progressive rendering
- Skeleton loaders reduce perceived loading time
- Composable pattern allows customization per screen

### Implementation Patterns

**Empty State Component** (`components/shared/EmptyState.tsx`):

```tsx
import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon: LucideIcon;
  heading: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
    variant?: "default" | "outline";
  };
}

export function EmptyState({ icon: Icon, heading, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <Icon className="w-16 h-16 text-muted-foreground mb-6" />
      <h3 className="text-lg font-semibold text-foreground mb-2">{heading}</h3>
      <p className="text-sm text-muted-foreground max-w-md mb-6">{description}</p>
      {action && (
        <Button variant={action.variant || "default"} onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}
```

**Usage Examples**:

```tsx
// Find Ride - No Results
<EmptyState
  icon={SearchX}
  heading="No rides found"
  description="Try adjusting your filters or search criteria. New rides are added frequently."
  action={{
    label: "Clear Filters",
    onClick: () => resetFilters(),
    variant: "outline"
  }}
/>

// Ride History - Empty
<EmptyState
  icon={History}
  heading="No ride history yet"
  description="Your completed rides will appear here. Start by finding a ride or creating one to share!"
/>

// Wallet - Zero Balance
<EmptyState
  icon={Wallet}
  heading="Your wallet is empty"
  description="Add funds to your wallet to book rides instantly without payment delays."
  action={{
    label: "Top Up Wallet",
    onClick: () => router.push('/wallet/topup')
  }}
/>
```

**Suspense Loading States** (`app/(dashboard)/find-ride/loading.tsx`):

```tsx
import { Skeleton } from '@/components/ui/skeleton';

export default function FindRideLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-12 w-full" />  {/* Search bar skeleton */}
      <div className="grid gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-32 w-full" />  {/* Ride card skeleton */}
        ))}
      </div>
    </div>
  );
}
```

**Skeleton Component Patterns**:

```tsx
// List Skeleton
export function RideListSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="border rounded-lg p-6 space-y-3">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-10 w-32" />
        </div>
      ))}
    </div>
  );
}

// Card Skeleton
export function RideCardSkeleton() {
  return (
    <div className="border rounded-lg p-6 space-y-4">
      <div className="flex items-start gap-4">
        <Skeleton className="h-10 w-10 rounded-full" /> {/* Avatar */}
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" /> {/* Name */}
          <Skeleton className="h-3 w-24" /> {/* Date */}
        </div>
      </div>
      <Skeleton className="h-6 w-full" /> {/* Route */}
      <Skeleton className="h-8 w-full" /> {/* Button */}
    </div>
  );
}
```

**Suspense Boundary Strategy**:

```tsx
// Page with parallel data fetching
export default async function DashboardPage() {
  return (
    <div className="space-y-8">
      <Suspense fallback={<UpcomingRideSkeleton />}>
        <UpcomingRide /> {/* Async Server Component */}
      </Suspense>

      <Suspense fallback={<RecentActivitySkeleton />}>
        <RecentActivity /> {/* Async Server Component */}
      </Suspense>
    </div>
  );
}
```

### Testing Loading States in Development

Add artificial delay in Server Actions:

```typescript
"use server";

export async function getRides() {
  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 2000)); // 2s delay
  }

  return db.ride.findMany();
}
```

---

## Research Summary & Next Steps

### Decisions Consolidated

| Research Task           | Decision                                  | Key Technology/Pattern              |
| ----------------------- | ----------------------------------------- | ----------------------------------- |
| 1. Banani Theme         | CSS variables + className overrides       | Tailwind v4, custom properties      |
| 2. Next.js 16 Async     | Always await params/searchParams          | Async Server Components             |
| 3. Socket.IO            | Custom server with React hooks            | tsx server.ts, useSocket hook       |
| 4. Form Validation      | Custom hook with Zod, on-blur + real-time | useFormValidation, aria-describedby |
| 5. QR Payments          | Transaction ID + signature + timestamp    | qrcode, jsqr, HMAC SHA-256          |
| 6. PDF Invoice          | React components with streaming           | @react-pdf/renderer, API route      |
| 7. Empty/Loading States | Reusable components + Suspense            | EmptyState, Skeleton, loading.tsx   |

### Implementation Readiness

✅ All research tasks completed  
✅ No blocking unknowns remain  
✅ Technology choices validated  
✅ Code patterns documented with examples  
✅ Ready to proceed to Phase 1: Design & Contracts

### Phase 1 Inputs

With research complete, Phase 1 will generate:

1. **data-model.md**: Entity design, field validation rules, relationships (Prisma schema already complete, validation needed)
2. **contracts/**: API routes spec, WebSocket events, component props interfaces
3. **quickstart.md**: Development setup, environment variables, running locally

All unknowns from Technical Context have been resolved through research.
