# WebSocket Events Specification

**Phase**: 1 (Design & Contracts)  
**Date**: 2026-03-31  
**Technology**: Socket.IO 4.8 with custom Next.js server

This document defines all real-time WebSocket event contracts for bidirectional communication between server and clients.

---

## Architecture

**Server**: Custom Node.js HTTP server (`server.ts`) with Socket.IO attached.  
**Client**: React hook (`hooks/useSocket.ts`) manages connection lifecycle.  
**Room Strategy**: User-specific rooms (`user:{userId}`) for targeted broadcasts.

---

## Connection Flow

### Client → Server

#### `connection` (automatic)

**Fired**: When client connects to Socket.IO server.

**Server Handler**:

```typescript
io.on("connection", (socket) => {
  console.log(`Client connected: ${socket.id}`);

  socket.on("disconnect", () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});
```

#### `auth:join`

**Purpose**: Join user-specific room after authentication.

**Client Emits**:

```typescript
socket.emit('auth:join', userId: string);
```

**Server Handler**:

```typescript
socket.on("auth:join", (userId: string) => {
  socket.join(`user:${userId}`);
  console.log(`User ${userId} joined their room`);
});
```

**When**: Immediately after socket connection established in `useSocket` hook.

---

## Server → Client Events

All events below are emitted by the server to specific user rooms or broadcast to all clients.

---

### Ride Events

#### `ride:new`

**Purpose**: Notify all clients when a new ride is created.

**Target**: Broadcast to all connected clients.

**Payload**:

```typescript
{
  id: string;
  origin: string;
  destination: string;
  departAt: string; // ISO 8601
  availableSeats: number;
  pricePerSeat: number;
  status: "OPEN";
  creator: {
    id: string;
    name: string;
  }
}
```

**Emitted By**: `createRide` Server Action after successful ride creation.

**Client Handler** (in `useSocket`):

```typescript
socket.on("ride:new", (ride: Ride) => {
  // Add ride to Zustand store (useRideStore)
  useRideStore.getState().addRide(ride);

  // Show toast notification (optional)
  toast.info(`New ride: ${ride.origin} → ${ride.destination}`);
});
```

---

#### `ride:updated`

**Purpose**: Notify when ride details change (seat availability, status).

**Target**: Broadcast to all clients OR specific user room (creator + passengers).

**Payload**:

```typescript
{
  rideId: string;
  changes: {
    availableSeats?: number;
    status?: RideStatus;
  };
}
```

**Emitted By**:

- `acceptJoinRequest` (availableSeats decrements)
- `completeRide` (status → COMPLETED)
- `cancelRide` (status → CANCELLED)

**Client Handler**:

```typescript
socket.on("ride:updated", ({ rideId, changes }) => {
  // Update ride in store
  useRideStore.getState().updateRide(rideId, changes);

  // Revalidate page if viewing this ride
  if (currentRideId === rideId) {
    router.refresh();
  }
});
```

---

### Join Request Events

#### `request:new`

**Purpose**: Notify ride creator when a new join request is received.

**Target**: User room of ride creator (`user:{creatorId}`).

**Payload**:

```typescript
{
  id: string;
  rideId: string;
  offeredPrice: number;
  status: "PENDING";
  passenger: {
    id: string;
    name: string;
  }
  createdAt: string; // ISO 8601
}
```

**Emitted By**: `submitJoinRequest` Server Action.

**Client Handler**:

```typescript
socket.on("request:new", (request: JoinRequest) => {
  // Show notification toast
  toast.info(`New request from ${request.passenger.name} for ₹${request.offeredPrice}`);

  // If on ride-requests page, add to list (real-time update)
  if (currentPage === "/ride-requests") {
    useRequestStore.getState().addRequest(request);
  }

  // Increment unread notification count
  useNotificationStore.getState().incrementUnread();
});
```

---

#### `request:updated`

**Purpose**: Notify passenger when their join request status changes.

**Target**: User room of passenger (`user:{passengerId}`).

**Payload**:

```typescript
{
  requestId: string;
  rideId: string;
  status: RequestStatus;  // ACCEPTED, DECLINED, COUNTER_OFFERED, CANCELLED
  counterPrice?: number;  // Only if status = COUNTER_OFFERED
  booking?: {             // Only if status = ACCEPTED
    id: string;
    agreedPrice: number;
    platformFee: number;
  };
}
```

**Emitted By**:

- `acceptJoinRequest` (status: ACCEPTED)
- `declineJoinRequest` (status: DECLINED)
- `proposeCounterPrice` (status: COUNTER_OFFERED)

**Client Handler**:

```typescript
socket.on("request:updated", ({ requestId, status, counterPrice, booking }) => {
  if (status === "ACCEPTED") {
    toast.success("Your request was accepted! Booking confirmed.");
    router.push(`/dashboard`); // Redirect to dashboard
  } else if (status === "DECLINED") {
    toast.error("Your request was declined.");
  } else if (status === "COUNTER_OFFERED") {
    toast.info(`Counter-offer: ₹${counterPrice}`);
    // Show counter-offer modal
    useUIStore.getState().openCounterOfferModal(requestId, counterPrice);
  }

  // Update request in store
  useRequestStore.getState().updateRequest(requestId, { status, counterPrice });
});
```

---

### Notification Events

#### `notification:new`

**Purpose**: Deliver real-time in-platform notification to user.

**Target**: User room of notification recipient (`user:{userId}`).

**Payload** (Notification object):

```typescript
{
  id: string;
  type: NotificationType;
  message: string;
  isRead: false;
  relatedRideId?: string;
  relatedRequestId?: string;
  createdAt: string;  // ISO 8601
}
```

**Emitted By**: All Server Actions that create notifications (ride acceptance, counter-offer, etc.).

**Client Handler**:

```typescript
socket.on("notification:new", (notification: Notification) => {
  // Add to notification store
  useNotificationStore.getState().addNotification(notification);

  // Show toast with notification message
  toast(notification.message, {
    action: notification.relatedRideId
      ? {
          label: "View",
          onClick: () => router.push(`/find-ride/${notification.relatedRideId}`),
        }
      : undefined,
  });

  // Play notification sound (optional)
  if (Notification.permission === "granted") {
    new Notification("BikeShare", { body: notification.message });
  }
});
```

---

### Wallet Events

#### `wallet:update`

**Purpose**: Notify user when wallet balance changes (hold, release, refund).

**Target**: User room (`user:{userId}`).

**Payload**:

```typescript
{
  balance: number; // New wallet balance
  transaction: {
    id: string;
    amount: number; // Positive for credits, negative for debits
    type: TransactionType;
    createdAt: string;
  }
}
```

**Emitted By**:

- `acceptJoinRequest` (passenger: HOLD deduction)
- `completeRide` (creator: RELEASE credit)
- `cancelRide` (passenger: REFUND credit)
- `scanPaymentQR` (creator: RELEASE credit)

**Client Handler**:

```typescript
socket.on("wallet:update", ({ balance, transaction }) => {
  // Update wallet balance in auth store
  useAuthStore.getState().updateWalletBalance(balance);

  // Add transaction to wallet history
  useWalletStore.getState().addTransaction(transaction);

  // Show toast notification
  if (transaction.type === "HOLD") {
    toast.info(`₹${Math.abs(transaction.amount)} held for booking`);
  } else if (transaction.type === "RELEASE") {
    toast.success(`+₹${transaction.amount} added to wallet`);
  } else if (transaction.type === "REFUND") {
    toast.success(`+₹${transaction.amount} refunded to wallet`);
  }
});
```

---

## Connection State Management

Handled by Zustand store (`useUIStore`):

```typescript
interface UIState {
  socketConnected: boolean;
  setSocketConnected: (connected: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  socketConnected: false,
  setSocketConnected: (connected) => set({ socketConnected: connected }),
}));
```

**Usage in `useSocket` hook**:

```typescript
socket.on("connect", () => {
  useUIStore.getState().setSocketConnected(true);
  socket.emit("auth:join", userId);
});

socket.on("disconnect", () => {
  useUIStore.getState().setSocketConnected(false);
});
```

**UI Indicator** (optional):

```tsx
export function ConnectionStatus() {
  const connected = useUIStore((state) => state.socketConnected);

  if (connected) return null; // Don't show if connected

  return (
    <div className="fixed bottom-4 right-4 bg-destructive text-white px-4 py-2 rounded-lg">
      Reconnecting...
    </div>
  );
}
```

---

## Error Handling

### Connection Errors

```typescript
socket.on("connect_error", (error) => {
  console.error("Socket connection error:", error);
  toast.error("Connection lost. Reconnecting...");
});
```

### Reconnection Logic

Socket.IO automatically handles reconnection with exponential backoff:

```typescript
const socket = io({
  reconnection: true,
  reconnectionDelay: 1000, // 1s initial delay
  reconnectionDelayMax: 5000, // 5s max delay
  reconnectionAttempts: 5, // Try 5 times before giving up
  timeout: 10000, // 10s connection timeout
});
```

### Reconnection Events

```typescript
socket.on("reconnect_attempt", (attemptNumber) => {
  console.log(`Reconnection attempt ${attemptNumber}`);
});

socket.on("reconnect", (attemptNumber) => {
  console.log(`Reconnected after ${attemptNumber} attempts`);
  toast.success("Connection restored!");

  // Re-join user room
  socket.emit("auth:join", userId);
});

socket.on("reconnect_failed", () => {
  console.error("Reconnection failed after max attempts");
  toast.error("Could not reconnect. Please refresh the page.");
});
```

---

## Event Queue During Disconnection

**Problem**: Events emitted while client disconnected are lost.

**Solution**: Server-side event persistence (future enhancement, not in MVP).

**Workaround for MVP**:

- On reconnection, client refreshes critical data (rides, notifications) via Server Actions
- Server does NOT queue events for individual clients

```typescript
socket.on("reconnect", async () => {
  // Refresh notifications
  const notifications = await getNotifications();
  useNotificationStore.getState().setNotifications(notifications);

  // Refresh rides if on find-ride page
  if (currentPage === "/find-ride") {
    router.refresh(); // Triggers Server Component re-fetch
  }
});
```

---

## Testing WebSocket Events

### Development Testing

**Manual Testing**:

1. Open two browser windows (different users)
2. User A creates ride
3. User B should see `ride:new` event via toast notification
4. User B submits join request
5. User A should see `request:new` event in real-time

**Console Logging**:

```typescript
// In useSocket hook (development only)
if (process.env.NODE_ENV === "development") {
  socket.onAny((eventName, ...args) => {
    console.log(`[Socket] ${eventName}:`, args);
  });
}
```

### Event Simulation

For testing without multiple users, emit events manually in dev tools:

```javascript
// Simulate ride:new event
window.socket.emit("ride:new", {
  id: "test-ride-123",
  origin: "Test Origin",
  destination: "Test Destination",
  departAt: new Date().toISOString(),
  availableSeats: 1,
  pricePerSeat: 100,
  status: "OPEN",
  creator: { id: "test-user", name: "Test User" },
});
```

---

## Production Considerations

**Scaling**:

- Use Redis adapter for multi-server Socket.IO (horizontal scaling)
- Share socket state across instances

**Security**:

- Verify user authentication before joining rooms
- Validate event payloads server-side (prevent malicious clients)
- Rate limit socket connections (prevent DoS)

**Monitoring**:

- Track connection/disconnection rates
- Monitor event emission latency
- Alert on reconnection failures

---

## Summary

| Event              | Direction       | Target                | Purpose                 |
| ------------------ | --------------- | --------------------- | ----------------------- |
| `auth:join`        | Client → Server | N/A                   | Join user-specific room |
| `ride:new`         | Server → Client | All clients           | New ride created        |
| `ride:updated`     | Server → Client | All or specific users | Ride details changed    |
| `request:new`      | Server → Client | Creator room          | New join request        |
| `request:updated`  | Server → Client | Passenger room        | Request status changed  |
| `notification:new` | Server → Client | User room             | Real-time notification  |
| `wallet:update`    | Server → Client | User room             | Wallet balance changed  |

All events are handled in `hooks/useSocket.ts` and update Zustand stores for reactive UI.
