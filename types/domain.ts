/**
 * Shared domain types.
 *
 * All cross-cutting interfaces live here. Stores, components, and Server
 * Actions import from this file — not from each other.
 *
 * Rules:
 * - Only plain data shapes (no functions, no classes).
 * - Must match Prisma model field names exactly where applicable.
 * - String union types mirror Prisma enums so callers don't import @prisma/client.
 */

// ---------------------------------------------------------------------------
// User
// ---------------------------------------------------------------------------
export interface AuthUser {
  id: string;
  name: string;
  email?: string | null;
  mobile?: string;
}

// ---------------------------------------------------------------------------
// Ride
// ---------------------------------------------------------------------------
export type RideStatus = "OPEN" | "FULL" | "COMPLETED" | "CANCELLED";

export interface RideListItem {
  id: string;
  creatorId: string;
  creatorName: string;
  origin: string;
  destination: string;
  /** ISO 8601 string — serialized from Date for client transport */
  departAt: string;
  totalSeats: number;
  availableSeats: number;
  pricePerSeat: number;
  status: RideStatus;
}

export interface RideFilters {
  origin?: string;
  destination?: string;
  /** YYYY-MM-DD */
  date?: string;
}

// ---------------------------------------------------------------------------
// Join Request
// ---------------------------------------------------------------------------
export type RequestStatus = "PENDING" | "ACCEPTED" | "DECLINED" | "COUNTER_OFFERED" | "CANCELLED";

// ---------------------------------------------------------------------------
// Booking / Payment
// ---------------------------------------------------------------------------
export type PaymentStatus = "HELD" | "SETTLED" | "REFUNDED";

// ---------------------------------------------------------------------------
// Wallet transaction
// ---------------------------------------------------------------------------
export type TransactionType = "HOLD" | "RELEASE" | "REFUND" | "TOPUP";

export interface WalletTransaction {
  id: string;
  /** Negative for HOLD (deduction), positive for DEPOSIT / RELEASE / REFUND */
  amount: number;
  type: TransactionType;
  createdAt: string;
  rideSummary: string | null;
}

// ---------------------------------------------------------------------------
// Notifications (real-time + persisted)
// ---------------------------------------------------------------------------
export type NotificationType =
  | "JOIN_REQUEST"
  | "REQUEST_ACCEPTED"
  | "REQUEST_DECLINED"
  | "COUNTER_OFFER"
  | "COUNTER_ACCEPTED"
  | "RIDE_STATUS_CHANGED";

export interface AppNotification {
  id: string;
  type: NotificationType | string; // string fallback for future types
  message: string;
  isRead: boolean;
  relatedRideId?: string | null;
  relatedRequestId?: string | null;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Insufficient funds — returned by Server Actions for client-side rich error UI
// ---------------------------------------------------------------------------
export interface InsufficientFundsInfo {
  /** Passenger's current wallet balance in ₹ */
  balance: number;
  /** Total amount required (agreedPrice + platformFee) */
  required: number;
  /** required - balance */
  shortfall: number;
}

// ---------------------------------------------------------------------------
// Chat / Messaging
// ---------------------------------------------------------------------------
export type MessageType = "TEXT" | "SYSTEM" | "COUNTER_OFFER" | "ACCEPT_OFFER" | "REJECT_OFFER";

export interface ChatMessage {
  id: string;
  joinRequestId: string;
  senderId: string;
  recipientId: string;
  content: string;
  messageType: MessageType;
  metadata?: Record<string, unknown> | null;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ChatHistory {
  messages: ChatMessage[];
  hasMore: boolean;
  totalCount: number;
}
