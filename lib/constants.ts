/**
 * App-wide constants.
 * Import from here — never hardcode these values inline.
 */

// ---------------------------------------------------------------------------
// Navigation routes
// All route strings live here. Use these in href, redirect(), router.push().
// ---------------------------------------------------------------------------
export const ROUTES = {
  // Auth
  signIn: "/sign-in",
  signUp: "/sign-up",
  forgotPassword: "/forgot-password",
  // Dashboard
  dashboard: "/dashboard",
  createRide: "/create-ride",
  findRide: "/find-ride",
  findRideRequests: "/find-ride/requests",
  rideRequests: "/ride-requests",
  rideHistory: "/ride-history",
  wallet: "/wallet",
  // Dynamic helpers
  rideDetail: (rideId: string) => `/find-ride/${rideId}`,
  invoice: (rideId: string) => `/ride-history/${rideId}/invoice`,
} as const;

// Routes that require an authenticated session (used in middleware/proxy).
export const PROTECTED_ROUTES = [
  ROUTES.dashboard,
  ROUTES.createRide,
  ROUTES.findRide,
  ROUTES.rideRequests,
  ROUTES.wallet,
  ROUTES.rideHistory,
] as const;

// ---------------------------------------------------------------------------
// Wallet
// ---------------------------------------------------------------------------
export const WALLET = {
  /** Minimum single top-up amount in ₹ */
  MIN_DEPOSIT: 10,
  /** Maximum single top-up amount in ₹ */
  MAX_DEPOSIT: 10_000,
  /** Currency symbol */
  CURRENCY_SYMBOL: "₹",
  /** Locale used for all number/date formatting */
  LOCALE: "en-IN",
} as const;

// ---------------------------------------------------------------------------
// Ride
// ---------------------------------------------------------------------------
export const RIDE = {
  /** Bikes always have exactly 1 pillion seat */
  SEATS: 1,
  /** Minimum price per seat in ₹ */
  MIN_PRICE: 1,
} as const;

// ---------------------------------------------------------------------------
// QR Payment
// ---------------------------------------------------------------------------
export const QR = {
  /** JWT expiry for payment QR codes (used by SignJWT) */
  EXPIRY: "15m",
  /** HMAC algorithm */
  ALGORITHM: "HS256",
} as const;

// ---------------------------------------------------------------------------
// Ride / Request status labels (human-readable)
// ---------------------------------------------------------------------------
export const STATUS_LABELS: Record<string, string> = {
  // Ride statuses
  OPEN: "Open",
  FULL: "Full",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  // Request statuses
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
  COUNTER_OFFERED: "Counter Offer",
  COUNTER_ACCEPTED: "Accepted",
  COUNTER_REJECTED: "Rejected",
  // Payment statuses
  HELD: "Held",
  SETTLED: "Settled",
  REFUNDED: "Refunded",
} as const;

// ---------------------------------------------------------------------------
// Transaction type labels
// ---------------------------------------------------------------------------
export const TRANSACTION_LABELS: Record<string, string> = {
  DEPOSIT: "Wallet Top-up",
  HOLD: "Payment Hold",
  RELEASE: "Payment Released",
  REFUND: "Refund",
} as const;
