# Component Props Interfaces

**Phase**: 1 (Design & Contracts)  
**Date**: 2026-03-31  
**Purpose**: TypeScript interfaces for shared component props

This document defines prop contracts for reusable components across the application, ensuring type safety and consistency.

---

## Layout Components

### `Navbar`

**File**: `components/shared/Navbar.tsx`  
**Type**: Client Component (`"use client"`)

```typescript
interface NavbarProps {
  user: {
    id: string;
    name: string;
    email?: string;
    walletBalance: number;
  };
}
```

**Usage**:

```tsx
<Navbar user={session.user} />
```

---

### `Sidebar`

**File**: `components/shared/Sidebar.tsx`  
**Type**: Client Component (mobile state management)

```typescript
interface SidebarProps {
  // No props - uses usePathname() hook internally for active state
}
```

**Usage**:

```tsx
<Sidebar />
```

---

### `Footer`

**File**: `components/shared/Footer.tsx`  
**Type**: Server Component

```typescript
interface FooterProps {
  // No props - static content
}
```

---

## Ride Components

### `RideCard`

**File**: `components/shared/RideCard.tsx`  
**Type**: Server Component (display only)

```typescript
interface RideCardProps {
  ride: {
    id: string;
    origin: string;
    destination: string;
    departAt: Date;
    availableSeats: number;
    pricePerSeat: number;
    status: RideStatus;
    creator: {
      id: string;
      name: string;
    };
  };
  variant?: "default" | "compact"; // Default: 'default'
}
```

**Usage**:

```tsx
<RideCard ride={ride} variant="compact" />
```

---

### `RideDetailClient`

**File**: `components/shared/RideDetailClient.tsx`  
**Type**: Client Component (interactive actions)

```typescript
interface RideDetailClientProps {
  ride: {
    id: string;
    origin: string;
    destination: string;
    departAt: Date;
    totalSeats: number;
    availableSeats: number;
    pricePerSeat: number;
    status: RideStatus;
    createdAt: Date;
    creator: {
      id: string;
      name: string;
      mobile?: string; // Only if current user is passenger
    };
  };
  isCreator: boolean; // True if current user created this ride
  existingRequest?: {
    // Passenger's existing join request (if any)
    id: string;
    status: RequestStatus;
    offeredPrice: number;
    counterPrice?: number;
  };
}
```

**Usage**:

```tsx
<RideDetailClient
  ride={ride}
  isCreator={session.userId === ride.creator.id}
  existingRequest={userRequest}
/>
```

---

### `FindRideFilters`

**File**: `components/shared/FindRideFilters.tsx`  
**Type**: Client Component (form state)

```typescript
interface FindRideFiltersProps {
  initialFilters?: {
    origin?: string;
    destination?: string;
    date?: string;
  };
  onFilterChange: (filters: RideFilters) => void;
}

interface RideFilters {
  origin?: string;
  destination?: string;
  date?: string;
  minPrice?: number;
  maxPrice?: number;
}
```

**Usage**:

```tsx
<FindRideFilters
  initialFilters={{ origin: "Mumbai" }}
  onFilterChange={(filters) => router.push(`/find-ride?${new URLSearchParams(filters)}`)}
/>
```

---

## Request Management Components

### `RideRequestsClient`

**File**: `components/shared/RideRequestsClient.tsx`  
**Type**: Client Component (list with actions)

```typescript
interface RideRequestsClientProps {
  requests: Array<{
    id: string;
    offeredPrice: number;
    counterPrice?: number;
    status: RequestStatus;
    createdAt: Date;
    passenger: {
      id: string;
      name: string;
    };
    ride: {
      id: string;
      origin: string;
      destination: string;
      pricePerSeat: number;
    };
  }>;
}
```

**Usage**:

```tsx
<RideRequestsClient requests={joinRequests} />
```

---

### `RequestResponseClient`

**File**: `components/shared/RequestResponseClient.tsx`  
**Type**: Client Component (accept/decline actions)

```typescript
interface RequestResponseClientProps {
  requestId: string;
  passengerId: string;
  passengerName: string;
  offeredPrice: number;
  rideId: string;
  onAccept?: () => void; // Callback after successful acceptance
  onDecline?: () => void; // Callback after successful decline
  onCounterOffer?: () => void; // Callback after counter-offer sent
}
```

**Usage**:

```tsx
<RequestResponseClient
  requestId={request.id}
  passengerId={request.passengerId}
  passengerName={request.passenger.name}
  offeredPrice={request.offeredPrice}
  rideId={request.rideId}
  onAccept={() => router.refresh()}
/>
```

---

### `NegotiationModal`

**File**: `components/shared/NegotiationModal.tsx`  
**Type**: Client Component (dialog with form)

```typescript
interface NegotiationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestId: string;
  currentPrice: number; // Original offered price or counter-price
  mode: "propose" | "accept" | "reject";
}
```

**Usage**:

```tsx
<NegotiationModal
  open={modalOpen}
  onOpenChange={setModalOpen}
  requestId={request.id}
  currentPrice={request.offeredPrice}
  mode="propose"
/>
```

---

## Wallet Components

### `WalletQRSection`

**File**: `components/shared/WalletQRSection.tsx`  
**Type**: Client Component (QR generation & scanning)

```typescript
interface WalletQRSectionProps {
  bookings: Array<{
    id: string;
    agreedPrice: number;
    platformFee: number;
    paymentStatus: PaymentStatus;
    ride: {
      origin: string;
      destination: string;
      departAt: Date;
    };
    passenger: {
      name: string;
    };
  }>;
}
```

**Usage**:

```tsx
<WalletQRSection bookings={creatorBookings} />
```

---

### `QRCodeDialog`

**File**: `components/shared/QRCodeDialog.tsx`  
**Type**: Client Component (display QR for creator)

```typescript
interface QRCodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bookingId: string;
  passengerName: string;
  amount: number;
}
```

**Usage**:

```tsx
<QRCodeDialog
  open={qrDialogOpen}
  onOpenChange={setQrDialogOpen}
  bookingId={booking.id}
  passengerName={booking.passenger.name}
  amount={booking.agreedPrice}
/>
```

---

### `QRScannerDialog`

**File**: `components/shared/QRScannerDialog.tsx`  
**Type**: Client Component (camera scanner for passenger)

```typescript
interface QRScannerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onScanSuccess: (data: string) => void; // QR data string
  onScanError?: (error: string) => void;
}
```

**Usage**:

```tsx
<QRScannerDialog
  open={scannerOpen}
  onOpenChange={setScannerOpen}
  onScanSuccess={(qrData) => handlePaymentScan(qrData)}
  onScanError={(err) => toast.error(err)}
/>
```

---

## Form Components

### `CreateRideModal`

**File**: `components/shared/CreateRideModal.tsx`  
**Type**: Client Component (form with validation)

```typescript
interface CreateRideModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (ride: Ride) => void; // Callback with created ride
}
```

**Usage**:

```tsx
<CreateRideModal
  open={modalOpen}
  onOpenChange={setModalOpen}
  onSuccess={(ride) => router.push(`/find-ride/${ride.id}`)}
/>
```

---

## Empty State Components

### `EmptyState`

**File**: `components/shared/EmptyState.tsx`  
**Type**: Server Component (no state)

```typescript
import { LucideIcon } from "lucide-react";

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
```

**Usage**:

```tsx
<EmptyState
  icon={SearchX}
  heading="No rides found"
  description="Try adjusting your filters or search criteria."
  action={{
    label: "Clear Filters",
    onClick: () => resetFilters(),
    variant: "outline",
  }}
/>
```

---

## Skeleton Components

### `RideCardSkeleton`

**File**: `components/shared/RideCardSkeleton.tsx`  
**Type**: Server Component

```typescript
interface RideCardSkeletonProps {
  count?: number; // Default: 1 (number of skeletons to render)
}
```

**Usage**:

```tsx
<RideCardSkeleton count={3} />
```

---

## Auth Components

### `SessionHydrator`

**File**: `components/shared/SessionHydrator.tsx`  
**Type**: Client Component (useEffect to hydrate Zustand)

```typescript
interface SessionHydratorProps {
  session: {
    user: {
      id: string;
      name: string;
      email?: string;
      mobile: string;
      walletBalance: number;
    };
    expires: string;
  } | null;
}
```

**Usage**:

```tsx
// In root layout
<SessionHydrator session={await getSession()} />
```

**Purpose**: Server session → Client Zustand store hydration.

---

## shadcn UI Component Props

All shadcn UI components (`components/ui/*`) follow Radix UI prop contracts. Refer to shadcn documentation for detailed prop interfaces:

- **Button**: `variant`, `size`, `asChild`, `disabled`
- **Card**: `className` (accepts Tailwind classes)
- **Dialog**: `open`, `onOpenChange`, `modal`
- **Input**: Standard HTML input attributes
- **Label**: `htmlFor`, `className`
- **Select**: `value`, `onValueChange`, `disabled`

**Example**:

```tsx
<Button variant="default" size="lg" disabled={loading}>
  Submit
</Button>
```

---

## Type Export Pattern

All component prop interfaces should be exported for reuse:

```typescript
// components/shared/RideCard.tsx
export interface RideCardProps {
  ride: {
    /* ... */
  };
}

export function RideCard({ ride }: RideCardProps) {
  // Component implementation
}
```

**Usage in tests**:

```typescript
import { RideCardProps } from "@/components/shared/RideCard";

const mockProps: RideCardProps = {
  ride: {
    /* mock data */
  },
};
```

---

## Naming Conventions

**Component Files**: PascalCase, descriptive names

- ✅ `RideDetailClient.tsx`
- ❌ `ride-detail.tsx`

**Props Interfaces**: Component name + `Props` suffix

- ✅ `RideCardProps`
- ❌ `IRideCard` or `RideCardInterface`

**Prop Names**: camelCase

- ✅ `onOpenChange`, `initialFilters`
- ❌ `OnOpenChange`, `initial_filters`

**Boolean Props**: `is*`, `has*`, `should*` prefixes

- ✅ `isCreator`, `hasRequest`, `shouldShowActions`
- ❌ `creator`, `request`, `showActions`

**Callback Props**: `on*` prefix

- ✅ `onSuccess`, `onFilterChange`
- ❌ `success`, `filterChange`

---

## Accessibility Props

All interactive components should support:

```typescript
interface AccessibleProps {
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  role?: string;
}
```

**Example**:

```tsx
<button
  aria-label="Submit join request"
  aria-invalid={!!error}
  aria-describedby={error ? "error-message" : undefined}
>
  Join Ride
</button>
```

---

## Summary

All components follow these principles:

- ✅ Explicit TypeScript interfaces for props
- ✅ Optional props with default values documented
- ✅ Callback props typed with parameter signatures
- ✅ Complex objects typed with nested interfaces
- ✅ Exported interfaces for testing and reuse
- ✅ Accessibility attributes included where applicable
