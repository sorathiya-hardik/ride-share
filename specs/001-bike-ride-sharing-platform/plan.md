# Plan: Bike Ride-Sharing Platform — Full Implementation

**Feature Branch**: `001-bike-ride-sharing-platform`  
**Created**: 2026-03-30  
**Status**: Approved  

## Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16.2.1 (App Router, Server Components) |
| UI | shadcn/ui + Radix UI + Tailwind CSS v4 |
| State | Zustand (client-only, devtools middleware) |
| Realtime | Socket.io via custom `server.ts` |
| Auth | NextAuth.js v5 / Auth.js — Credentials provider, JWT |
| Database | PostgreSQL via Prisma |
| Validation | Zod (centralised in `lib/validators.ts`) |
| Invoice | @react-pdf/renderer (server-side PDF) |
| Testing | Vitest (units), Playwright (E2E) |
| Language | TypeScript 5 strict |

## Architecture Decisions

- **Custom server (`server.ts`)**: Required to attach Socket.io to the Node.js HTTP server. Disables Automatic Static Optimization — acceptable tradeoff for real-time notifications.
- **Auth middleware file**: `proxy.ts` (Next.js 16 middleware naming convention).
- **Session DAL**: `verifySession()` wrapped in React `cache()` — called as first statement in every Server Action and Server Component that requires auth.
- **Platform fee**: Tiered flat fee (`<₹100→₹1`, `₹100–₹199→₹2`, `₹200–₹299→₹3`, `≥₹300→₹4`). Displayed as both absolute rupee amount and effective percentage before booking confirmation (FR-008).
- **Ride seats**: Fixed at 1 per booking (bike constraint). `Booking.seatCount` is always 1.
- **Ride status transitions**: Creator manually triggers both `IN_PROGRESS` and `COMPLETED` via dedicated buttons on the ride detail page.
- **Wallet top-up**: Out of scope for v1. Initial wallet seeded during development/testing.
- **QR offline payment**: Creator generates QR; passenger scans via browser camera API (`getUserMedia`/`jsQR`) or manually enters the reference code — the QR marks the booking settled server-side.
- **In-platform notifications**: Stored in DB via a `Notification` model (for persistence across page loads) AND delivered in-session via Socket.io.
- **Overbooking prevention**: `respondToRequest` and `respondToCounter` use a Prisma `$transaction` to atomically decrement `availableSeats` and create the `Booking`.

## Next.js 16 Breaking-Change Notes

- `params` in pages/layouts are Promises → always `await params` before destructuring.
- Route Handlers: named exports (`GET`, `POST`…), Web API `Request`/`Response` (not Node `req`/`res`).
- Dynamic GET Route Handlers need `export const dynamic = 'force-dynamic'`.
- Server Actions: `'use server'` directive, POST-only, receive `FormData`, auth must be verified inside each action.
- shadcn/ui NOT installed at project start → must run `npx shadcn@latest init` first.

---

## File Structure

```
app/
  (auth)/
    layout.tsx              # Centered card, no sidebar
    sign-up/page.tsx
    sign-in/page.tsx
  (dashboard)/
    layout.tsx              # Wraps DashboardShell
    dashboard/page.tsx
    create-ride/page.tsx
    find-ride/
      page.tsx
      [rideId]/page.tsx
      requests/page.tsx     # Passenger: my requests
    ride-requests/page.tsx  # Creator: incoming requests
    wallet/page.tsx
    ride-history/
      page.tsx
      [rideId]/invoice/page.tsx
  api/
    auth/[...nextauth]/route.ts
    invoice/[bookingId]/route.ts
  globals.css
  layout.tsx
components/
  ui/                       # shadcn generated components
  forms/                    # Form components (Client Components)
  shared/                   # Sidebar, Navbar, DashboardShell, RideCard, etc.
  icons.tsx
lib/
  db.ts                     # Prisma singleton
  auth.ts                   # NextAuth config (also at root as auth.ts)
  session.ts                # verifySession() with React cache()
  platformFee.ts            # Tier calculator
  socket.ts                 # Client-side Socket.io singleton
  validators.ts             # All Zod schemas (centralised)
  actions/
    auth.actions.ts
    ride.actions.ts
    request.actions.ts
    wallet.actions.ts
    invoice.actions.ts
  invoice/
    InvoiceDocument.tsx     # @react-pdf/renderer Document
stores/
  useAuthStore.ts           # User + wallet (devtools + selectors)
  useRideStore.ts           # Rides + filters (devtools + selectors)
  useNotificationStore.ts   # Notifications (devtools + selectors)
  useUIStore.ts             # Sidebar open, modal states (devtools)
hooks/
  useSocket.ts
prisma/
  schema.prisma
  migrations/
tests/
  unit/
  e2e/
server.ts                   # Custom Node.js + Socket.io server (root)
auth.ts                     # NextAuth v5 config (root)
proxy.ts                    # Next.js 16 middleware (root)
global.d.ts                 # global.io type declaration
```

---

## Data Models

```
User           id, name, mobile (unique), email (optional, unique),
               passwordHash, walletBalance (Decimal=0)

Ride           id, creatorId→User, origin, destination, departAt,
               totalSeats, availableSeats, pricePerSeat,
               status (OPEN|FULL|IN_PROGRESS|COMPLETED|CANCELLED)

JoinRequest    id, passengerId→User, rideId→Ride, offeredPrice,
               status (PENDING|COUNTER_OFFERED|ACCEPTED|DECLINED|CANCELLED),
               counterPrice?

Booking        id, passengerId→User, rideId→Ride,
               joinRequestId (unique), agreedPrice, platformFee,
               paymentStatus (HELD|SETTLED|REFUNDED), seatCount=1

WalletTransaction  id, userId→User, amount, type (HOLD|RELEASE|REFUND|TOPUP),
                   bookingId?, rideId?

Notification   id, userId→User, type, message, isRead=false,
               relatedRideId?, relatedRequestId?, createdAt
```

---

## Phase 1 — Foundation & Tooling

1. Install all deps: `next-auth@beta zustand prisma @prisma/client socket.io socket.io-client @react-pdf/renderer zod jose bcryptjs tsx qrcode jsqr`
2. Dev deps: `@types/bcryptjs @types/qrcode vitest @playwright/test`
3. `npx shadcn@latest init` (CSS variable mode, Tailwind v4)
4. Add shadcn components: button, input, label, card, badge, dialog, tabs, separator, avatar, dropdown-menu, form, select, sonner, sheet
5. Migrate `app/globals.css` → shadcn CSS variables + spec colour tokens
6. Update `app/layout.tsx` → Inter font, `<Toaster>` (sonner)
7. Create `server.ts` — Node http + Socket.io + Next.js handler; `global.io`
8. Create `global.d.ts` — type `global.io`
9. Update `package.json` scripts: dev=`tsx server.ts`, build=`next build`, start=`node dist/server.js`
10. Create `prisma/schema.prisma` — all 6 models + Notification model
11. Migration: `npx prisma migrate dev --name init`
12. Create `.env`, `.env.example`; update `.gitignore`
13. Create `lib/db.ts` — Prisma singleton
14. Create `auth.ts` (root) — NextAuth v5 credentials provider
15. Create `app/api/auth/[...nextauth]/route.ts`
16. Create `proxy.ts` — route protection middleware
17. Create `lib/session.ts` — `verifySession()` with React `cache()`
18. Create `lib/validators.ts` — ALL Zod schemas (UserRegisterSchema, RideCreateSchema, JoinRequestSchema, etc.)
19. Create `lib/platformFee.ts` — tier calculator + percentage formatter
20. Create Zustand stores in `stores/` with devtools + typed selectors: `useAuthStore`, `useRideStore`, `useNotificationStore`, `useUIStore`
21. Create `lib/socket.ts` — client Socket.io singleton
22. Create `hooks/useSocket.ts` — connection + event listeners

## Phase 2 — Database & Actions

Actions in `lib/actions/` (each calls `verifySession()` first):
- `auth.actions.ts`: `registerUser`, `loginUser`
- `ride.actions.ts`: `createRide`, `getRides(filters)`, `getRideById`, `updateRideStatus`
- `request.actions.ts`: `createJoinRequest`, `respondToRequest` (prisma.$transaction), `respondWithCounter`, `respondToCounter` (prisma.$transaction + holdFunds)
- `wallet.actions.ts`: `holdFunds`, `releaseFunds`, `refundFunds`, `getTransactions`, `generateQRData`, `markQRSettled`, `processQRScan` (passenger-side)
- `invoice.actions.ts`: `getInvoiceData`, `generateInvoicePDF`

## Phase 3 — Shared UI Components

In `components/shared/` unless under `components/ui/` (shadcn):
- `DashboardShell.tsx` (`'use client'`, uses `useUIStore` for sidebar state)
- `Sidebar.tsx`
- `Navbar.tsx`
- `Footer.tsx`
- `RideCard.tsx`
- `NegotiationModal.tsx`
- `QRCodeDialog.tsx`
- `QRScannerDialog.tsx` (passenger side — jsQR + getUserMedia)
- `components/icons.tsx`

## Phase 4 — Auth Screens

- `app/(auth)/layout.tsx`
- `app/(auth)/sign-up/page.tsx`
- `app/(auth)/sign-in/page.tsx`

## Phase 5 — Dashboard Screens

- `app/(dashboard)/layout.tsx`
- `app/(dashboard)/dashboard/page.tsx`
- `app/(dashboard)/create-ride/page.tsx`
- `app/(dashboard)/find-ride/page.tsx`
- `app/(dashboard)/find-ride/[rideId]/page.tsx`
- `app/(dashboard)/find-ride/requests/page.tsx`
- `app/(dashboard)/ride-requests/page.tsx`
- `app/(dashboard)/wallet/page.tsx`
- `app/(dashboard)/ride-history/page.tsx`
- `app/(dashboard)/ride-history/[rideId]/invoice/page.tsx`
- `app/api/invoice/[bookingId]/route.ts`
- `lib/invoice/InvoiceDocument.tsx`

## Phase 6 — Real-time

- Socket.io event handlers in `server.ts`
- `hooks/useSocket.ts` client integration

## Phase 7 — Polish

- `loading.tsx` / `error.tsx` per route segment
- Responsive audit (375px–1440px)
- Sticky mobile CTAs

---

## Verification

1. `npm run dev` starts without errors
2. Sign-up → sign-in → dashboard redirect
3. `proxy.ts` blocks unauthenticated access
4. Create Ride: fee tiers and percentage shown correctly
5. Find Ride: join request → real-time Socket.io notification to creator
6. Negotiate: counter-offer flow end-to-end (both paths: accept + reject)
7. Wallet: hold on booking (respondToRequest + respondToCounter both paths), release on completion
8. QR: creator generates, passenger scans (jsQR), marks settled; idempotency prevents double-settle
9. Departure time validation: join request on past rides rejected
10. Overbooking: concurrent requests use Prisma $transaction
11. Ride history: tabs filter correctly
12. Invoice: PDF downloads within 10 seconds
13. Responsive: 375px/768px/1024px/1440px — all flows functional

---

## Scope Excluded

- Real payment gateway (wallet Add Money = placeholder)
- Push/email notifications
- Map-based route visualisation
- Multi-currency
- Identity/OTP verification
- Admin panel / fee configuration UI
