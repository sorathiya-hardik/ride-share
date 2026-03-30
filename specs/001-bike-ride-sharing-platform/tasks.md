---
description: "Task list for Bike Ride-Sharing Platform implementation"
---

# Tasks: Bike Ride-Sharing Platform

**Feature Branch**: `001-bike-ride-sharing-platform`  
**Input**: `specs/001-bike-ride-sharing-platform/spec.md` + implementation plan  
**Created**: 2026-03-30  

**Tech stack**: Next.js 16 App Router · shadcn/ui · Tailwind v4 · Zustand · NextAuth v5 · Prisma · PostgreSQL · Socket.io · @react-pdf/renderer · Zod · TypeScript

**Organization**: Tasks are grouped by user story for independent implementation and testing.  
**[P]** = can run in parallel (different files, no dependencies on incomplete tasks)  
**[USn]** = belongs to User Story n  

---

## Phase 1: Setup & Tooling

**Purpose**: Install all dependencies and configure the project scaffold so every subsequent phase has a working baseline.

- [ ] T001 Install all production dependencies in one pass: `next-auth@beta zustand prisma @prisma/client socket.io socket.io-client @react-pdf/renderer zod jose bcryptjs tsx` in [package.json](../../package.json)
- [ ] T002 Install all dev dependencies: `@types/bcryptjs @types/socket.io-client` in [package.json](../../package.json)
- [ ] T003 Initialise shadcn/ui with `npx shadcn@latest init` (CSS variable mode, Tailwind v4 compatible) — generates [components.json](../../components.json) and updates [app/globals.css](../../app/globals.css)
- [ ] T004 [P] Add shadcn components: `button input label card badge dialog tabs separator avatar dropdown-menu form select sonner` via `npx shadcn@latest add <component>`
- [ ] T005 [P] Update [app/globals.css](../../app/globals.css) — replace Geist-font theme with shadcn CSS variable conventions, keep spec colour tokens (#2563EB primary, #10B981 success, #F59E0B warning, #EF4444 error, #F9FAFB bg, #111827 text)
- [ ] T006 [P] Update [app/layout.tsx](../../app/layout.tsx) — switch to Inter font from `next/font/google`, add `<Toaster>` (sonner), set metadata title "RideShare – Bike Ride Sharing"
- [ ] T007 [P] Create [.env](../../.env) at repo root with `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL=http://localhost:3000`, `NEXT_PUBLIC_SOCKET_URL=http://localhost:3000`
- [ ] T008 [P] Create [.env.example](../../.env.example) with all variable names (values redacted) for team reference
- [ ] T009 Update [.gitignore](../../.gitignore) to include `.env` and ensure `.env.example` is tracked
- [ ] T010 Create custom server file [server.ts](../../server.ts) at root — `http.createServer()` wrapping Next.js `app.getRequestHandler()`, attach Socket.io, store instance on `global.io`, listen on `PORT || 3000`
- [ ] T011 Create [global.d.ts](../../global.d.ts) at root — declare `global.io: import('socket.io').Server` to type the global Socket.io instance
- [ ] T012 Update [package.json](../../package.json) scripts: `"dev": "tsx server.ts"`, `"build": "next build"`, `"start": "node dist/server.js"`
- [ ] T013 Verify `npm run dev` starts without errors at this stage

---

## Phase 2: Foundational Infrastructure

**Purpose**: Database schema, auth, middleware, utilities, and shared client primitives that MUST be complete before any user story can be implemented.

**⚠️ CRITICAL**: No user story work can begin until this entire phase is complete.

### Database

- [ ] T014 Create [prisma/schema.prisma](../../prisma/schema.prisma) with datasource (PostgreSQL) and generator block
- [ ] T015 [P] Add `User` model to [prisma/schema.prisma](../../prisma/schema.prisma): id (cuid), name, mobile (unique), email (unique, optional), passwordHash, walletBalance (Decimal default 0), createdAt
- [ ] T016 [P] Add `Ride` model to [prisma/schema.prisma](../../prisma/schema.prisma): id, creatorId→User, origin, destination, departAt (DateTime), totalSeats (Int), availableSeats (Int), pricePerSeat (Decimal), status (enum: OPEN/FULL/IN_PROGRESS/COMPLETED/CANCELLED), createdAt
- [ ] T017 [P] Add `JoinRequest` model to [prisma/schema.prisma](../../prisma/schema.prisma): id, passengerId→User, rideId→Ride, offeredPrice (Decimal), status (enum: PENDING/COUNTER_OFFERED/ACCEPTED/DECLINED/CANCELLED), counterPrice (Decimal?), createdAt
- [ ] T018 [P] Add `Booking` model to [prisma/schema.prisma](../../prisma/schema.prisma): id, passengerId→User, rideId→Ride, joinRequestId→JoinRequest (unique), agreedPrice (Decimal), platformFee (Decimal), paymentStatus (enum: HELD/SETTLED/REFUNDED), createdAt
- [ ] T019 [P] Add `WalletTransaction` model to [prisma/schema.prisma](../../prisma/schema.prisma): id, userId→User, amount (Decimal), type (enum: HOLD/RELEASE/REFUND/TOPUP), bookingId? → Booking, rideId? → Ride, createdAt
- [ ] T020 Run `npx prisma generate` and `npx prisma db push` to apply schema
- [ ] T021 Create [lib/db.ts](../../lib/db.ts) — Prisma singleton client (prevents multiple instances in dev hot-reload)

### Authentication

- [ ] T022 Create [auth.ts](../../auth.ts) at root — NextAuth v5 config: credentials provider (mobile-or-email + password), bcrypt password verify, JWT strategy, session callback maps `user.id`
- [ ] T023 Create [app/api/auth/[...nextauth]/route.ts](../../app/api/auth/[...nextauth]/route.ts) — export `{ handlers: { GET, POST } }` from `auth.ts`
- [ ] T024 Create [lib/session.ts](../../lib/session.ts) — `verifySession()` wrapped in React `cache()`, reads session from NextAuth, throws `redirect('/sign-in')` if unauthenticated
- [ ] T025 Create [proxy.ts](../../proxy.ts) at root (Next.js 16 middleware) — protect `/dashboard`, `/create-ride`, `/find-ride`, `/ride-requests`, `/wallet`, `/ride-history`; redirect unauthenticated → `/sign-in`; allow unauthenticated on `/find-ride` for browse-only

### Utilities & Stores

- [ ] T026 [P] Create [lib/platformFee.ts](../../lib/platformFee.ts) — pure function `getPlatformFee(price: number): number` implementing: `<100→1`, `100–199→2`, `200–299→3`, `≥300→4`
- [ ] T027 [P] Create [store/useAuthStore.ts](../../store/useAuthStore.ts) — Zustand store: `{ user, walletBalance, setUser, clearUser }`
- [ ] T028 [P] Create [store/useRideStore.ts](../../store/useRideStore.ts) — Zustand store: `{ rides, activeRide, filters, setRides, setFilters }`
- [ ] T029 [P] Create [store/useNotificationStore.ts](../../store/useNotificationStore.ts) — Zustand store: `{ notifications[], addNotification, markRead, clearAll }`
- [ ] T030 [P] Create [lib/socket.ts](../../lib/socket.ts) — client-side Socket.io singleton: `io(process.env.NEXT_PUBLIC_SOCKET_URL)` with lazy init
- [ ] T031 [P] Create [hooks/useSocket.ts](../../hooks/useSocket.ts) — `useEffect` hook: connect on auth, join user room (`join-user-room`), listen for `ride-request-new`, `request-updated`, `ride-status-changed` events, push to Zustand notification store

### Shared Components

- [ ] T032 [P] Create [components/icons.tsx](../../components/icons.tsx) — SVG icon set (HomeIcon, PlusCircleIcon, SearchIcon, ClockIcon, WalletIcon, LogOutIcon, BikeIcon, CheckCircleIcon, XCircleIcon, DownloadIcon, QrCodeIcon, BellIcon, UserIcon, MapPinIcon, CalendarIcon, IndianRupeeIcon, MenuIcon, XIcon, ChevronRightIcon, FileTextIcon, AlertCircleIcon, TrendingUpIcon, UsersIcon)
- [ ] T033 Create [components/Sidebar.tsx](../../components/Sidebar.tsx) — dark sidebar (slate-900), nav items with active highlight, mobile overlay (`fixed inset-0 z-40 bg-black/50`), `isOpen`/`onClose` props; items: Dashboard / Create Ride / Find Ride / Ride History / Wallet / Logout
- [ ] T034 Create [components/Navbar.tsx](../../components/Navbar.tsx) — sticky header, hamburger toggle, wallet balance chip (₹ from Zustand), notification bell with unread dot, avatar; `onMenuToggle` prop
- [ ] T035 Create [components/DashboardShell.tsx](../../components/DashboardShell.tsx) — `'use client'`, `useState` for sidebar open, composes Navbar + Sidebar + `<main>` content area with `lg:ml-60` offset
- [ ] T036 Create [components/Footer.tsx](../../components/Footer.tsx) — minimal footer: app name, Copyright, Privacy, Terms links
- [ ] T037 [P] Create [app/page.tsx](../../app/page.tsx) — `redirect('/sign-in')` (root redirects to auth)

**Checkpoint**: Foundation ready — all user story phases can now begin.

---

## Phase 3: User Story 1 — Create and Publish a Ride (Priority: P1) 🎯 MVP

**Goal**: A logged-in user can create a ride with all required fields; the ride immediately appears in the discovery list; ride status and join requests are visible to the creator.

**Independent Test**: Sign in → navigate to Create Ride → submit form → verify ride appears in Find Ride list with correct details and fees.

### Dashboard Layout Shell (required by US1 and all subsequent stories)

- [ ] T038 Create [app/(auth)/layout.tsx](../../app/(auth)/layout.tsx) — centered card wrapper, no sidebar/navbar/footer, `bg-gray-50 min-h-screen flex items-center justify-center`
- [ ] T039 Create [app/(dashboard)/layout.tsx](../../app/(dashboard)/layout.tsx) — wraps `<DashboardShell>` with `children`

### Implementation for User Story 1

- [ ] T040 [P] [US1] Create [lib/actions/ride.actions.ts](../../lib/actions/ride.actions.ts) — `'use server'`; implement `createRide(formData: FormData)`: calls `verifySession()`, Zod validates fields (origin, destination, departAt, seats, pricePerSeat), creates `Ride` in DB (availableSeats = totalSeats), `revalidatePath('/find-ride')`
- [ ] T041 [P] [US1] Create [lib/actions/ride.actions.ts](../../lib/actions/ride.actions.ts) — add `getRides(filters?: { origin?, destination?, date? })`: `force-dynamic` query, returns open rides with available seats; add `getRideById(id: string)`: returns full ride with creator info and join requests
- [ ] T042 [US1] Create [app/(dashboard)/create-ride/page.tsx](../../app/(dashboard)/create-ride/page.tsx) — `'use client'`; form fields: Start Location, Destination, Date & Time (datetime-local), Vehicle (Bike, fixed/disabled), Seats (1, fixed), Price ₹ (number); live platform fee display below price input using `getPlatformFee()`; shows fee breakdown: `ride price + ₹{fee} = ₹{total}`; submits via `createRide` server action; success redirect to `/find-ride`; inline Zod error display; loading/disabled state on submit
- [ ] T043 [US1] Add `updateRideStatus(rideId: string, status: RideStatus)` to [lib/actions/ride.actions.ts](../../lib/actions/ride.actions.ts) — `verifySession()`, verify caller is ride creator, update status, emit `ride-status-changed` via `global.io`
- [ ] T044 [US1] Create ride detail view in [app/(dashboard)/find-ride/[rideId]/page.tsx](../../app/(dashboard)/find-ride/[rideId]/page.tsx) — server component; `await params`; show: creator name/avatar, origin→destination, departure time, seats remaining, price, platform fee, total; ride status badge; if viewer is creator show status update buttons (Mark In Progress / Mark Complete); shows "Only 1 seat available" alert when `availableSeats === 1`

**Checkpoint**: US1 complete — a user can create a ride and see it in the system. Test independently before proceeding.

---

## Phase 4: User Story 2 — Discover and Request to Join a Ride (Priority: P1)

**Goal**: Any visitor can browse rides; logged-in passengers can filter, select a ride, and send a join request; creator and passenger are notified; seat count updates on acceptance.

**Independent Test**: User A creates a ride → User B (second account) opens Find Ride → filters by origin → sees the ride → requests to join → User A sees request in Ride Requests screen.

### Auth Screens (prerequisite for US2 testability)

- [ ] T045 [US2] Create [app/(auth)/sign-up/page.tsx](../../app/(auth)/sign-up/page.tsx) — `'use client'`; fields: Full Name, Mobile (required), Email (optional), Password, Confirm Password; Zod client-side validation (10-digit mobile, passwords match, min 8 chars); calls `registerUser` server action on submit; loading state; success → link to sign-in; error inline display; "Already have an account? Sign In" link
- [ ] T046 [US2] Create [lib/actions/auth.actions.ts](../../lib/actions/auth.actions.ts) — `'use server'`; `registerUser(formData)`: Zod validate, check mobile/email uniqueness, hash password with bcrypt (rounds=12), create `User` in DB, return `{ success: true }` or `{ error: string }`
- [ ] T047 [US2] Create [app/(auth)/sign-in/page.tsx](../../app/(auth)/sign-in/page.tsx) — `'use client'`; fields: Mobile or Email, Password; calls NextAuth `signIn('credentials', ...)` (client-side); loading state; error display for invalid credentials; success redirect to `/dashboard`; "Don't have an account? Sign Up" link

### Ride Discovery & Join Request

- [ ] T048 [P] [US2] Create [app/(dashboard)/find-ride/page.tsx](../../app/(dashboard)/find-ride/page.tsx) — server component; accepts searchParams `origin`, `destination`, `date`; calls `getRides(filters)`; renders filter bar + responsive ride card grid; each card shows: rider avatar, rider name, origin→destination, departure time, price ₹, platform fee ₹, available seats badge, "Only 1 seat available" highlight when `availableSeats === 1`, "Request Ride" CTA button; unauthenticated users see cards but "Request Ride" redirects to `/sign-in`
- [ ] T049 [P] [US2] Create [components/RideCard.tsx](../../components/RideCard.tsx) — `'use client'`; card component accepting ride data props; renders ride info, badges, platform fee; "Request Ride" button opens `NegotiationModal` or directly calls `createJoinRequest` at listed price; conditionally shows if viewer is creator (no self-joining)
- [ ] T050 [P] [US2] Create [components/NegotiationModal.tsx](../../components/NegotiationModal.tsx) — `'use client'`; Dialog (shadcn); shows listed price; offer price input ₹; actions: Send Offer (calls `createJoinRequest` with custom price), Accept Listed Price (calls `createJoinRequest` at listed price), Cancel; sent confirmation state
- [ ] T051 [US2] Create [lib/actions/request.actions.ts](../../lib/actions/request.actions.ts) — `'use server'`; `createJoinRequest(rideId, offeredPrice)`: `verifySession()`, check ride is OPEN and `availableSeats > 0`, check passenger has no existing PENDING/ACCEPTED request for the ride, create `JoinRequest` (status PENDING), emit `ride-request-new` event via `global.io` to ride creator's room; return `{ success: true, requestId }` or `{ error }`
- [ ] T052 [US2] Add `respondToRequest(requestId, action: 'ACCEPT'|'DECLINE')` to [lib/actions/request.actions.ts](../../lib/actions/request.actions.ts): `verifySession()` (must be ride creator), if ACCEPT: decrement `availableSeats`, set status ACCEPTED, create `Booking` (paymentStatus HELD), set ride status to FULL if `availableSeats === 0`, emit `request-updated`; if DECLINE: set status DECLINED, emit `request-updated`; `revalidatePath('/ride-requests')`
- [ ] T053 [US2] Create [app/(dashboard)/dashboard/page.tsx](../../app/(dashboard)/dashboard/page.tsx) — server component; `verifySession()`; welcome header with user name; 3 stats cards: Rides Created, Rides Joined, Wallet Balance ₹; 2 quick-action cards: "Create Ride" and "Find Ride" (large CTAs); recent notifications list (last 5, from DB); empty state for no notifications

**Checkpoint**: US2 complete — full ride creation → discovery → join request → acceptance loop works. Test with two accounts independently.

---

## Phase 5: User Story 3 — Manage Ride Requests & Negotiate Price (Priority: P2)

**Goal**: Ride creators see all incoming requests in one view; can accept, decline, or counter any request; passengers can accept or reject counter-offers.

**Independent Test**: Creator sees request list → submits a counter-price → passenger receives counter-offer notification → passenger accepts → booking is confirmed with agreed price.

### Ride Requests Screen

- [ ] T054 [P] [US3] Create [app/(dashboard)/ride-requests/page.tsx](../../app/(dashboard)/ride-requests/page.tsx) — server component; `verifySession()`; queries all rides by current user with their `JoinRequest[]` relation; groups requests by ride; each request row shows: passenger avatar + name, offered price ₹, status badge, timestamp; action buttons: Accept / Decline / Negotiate (when status is PENDING); counter-offer inline input when "Negotiate" is clicked; "First Come First Serve" label at top of each ride's request list; handles empty state "No pending requests"
- [ ] T055 [US3] Add `respondWithCounter(requestId, counterPrice)` to [lib/actions/request.actions.ts](../../lib/actions/request.actions.ts) — `'use server'`; `verifySession()` (must be creator); update `JoinRequest.counterPrice`, set status COUNTER_OFFERED; emit `request-updated` event to passenger's room
- [ ] T056 [US3] Add `respondToCounter(requestId, accept: boolean)` to [lib/actions/request.actions.ts](../../lib/actions/request.actions.ts) — `'use server'`; `verifySession()` (must be passenger); if accept: decrement `availableSeats`, create `Booking` with `agreedPrice = counterPrice`, paymentStatus HELD, set status ACCEPTED, emit `request-updated`; if reject: set status CANCELLED, emit `request-updated`

### Negotiation on Passenger Side

- [ ] T057 [P] [US3] Update [components/NegotiationModal.tsx](../../components/NegotiationModal.tsx) — add counter-offer display mode: when a `JoinRequest` has status COUNTER_OFFERED, show the counter price and "Accept Counter / Reject" buttons; accept calls `respondToCounter(id, true)`, reject calls `respondToCounter(id, false)`
- [ ] T058 [P] [US3] Create [app/(dashboard)/find-ride/requests/page.tsx](../../app/(dashboard)/find-ride/requests/page.tsx) — passenger-facing "My Requests" view; lists all of the current user's `JoinRequest` records with ride info, offered price, status badge; pending counter-offers show Accept/Reject inline

**Checkpoint**: US3 complete — complete negotiate flow works end-to-end. Creators and passengers can both resolve requests from one view.

---

## Phase 6: User Story 4 — Wallet Tracking & QR-Based Payment (Priority: P2)

**Goal**: Users see wallet balance; booking deducts funds into escrow; ride completion releases funds; QR code enables offline settlement; transaction history is fully visible.

**Independent Test**: Fund a test wallet → confirm a booking → verify balance shows held amount → mark ride complete → verify funds released to creator (minus fee) → generate QR → mark settled.

### Wallet Actions

- [ ] T059 [P] [US4] Create [lib/actions/wallet.actions.ts](../../lib/actions/wallet.actions.ts) — `'use server'`; `holdFunds(bookingId)`: `verifySession()`, deduct `agreedPrice + platformFee` from passenger wallet, create HOLD `WalletTransaction`, verify sufficient balance (error if insufficient); `releaseFunds(bookingId)`: release held amount to creator wallet minus fee, create RELEASE transaction for creator + close HOLD for passenger; `refundFunds(bookingId)`: reverse hold, create REFUND transaction; `getTransactions(userId)`: return all wallet transactions for user ordered by createdAt desc
- [ ] T060 [P] [US4] Add `generateQRData(bookingId)` to [lib/actions/wallet.actions.ts](../../lib/actions/wallet.actions.ts) — `verifySession()` (must be ride creator); serialize booking reference + amount + timestamp into a URL-safe payload; return QR data string (e.g., JSON stringified and base64 encoded); also add `markQRSettled(bookingId)`: verify caller is creator, update booking paymentStatus to SETTLED, create RELEASE transaction, emit `ride-status-changed`
- [ ] T061 [US4] Update `respondToRequest` (accept branch) in [lib/actions/request.actions.ts](../../lib/actions/request.actions.ts) — call `holdFunds(newBookingId)` immediately after creating Booking; rollback booking creation if hold fails due to insufficient balance; return `{ error: 'Insufficient wallet balance' }` to surface in UI

### Wallet Screen

- [ ] T062 [US4] Create [app/(dashboard)/wallet/page.tsx](../../app/(dashboard)/wallet/page.tsx) — server component; `verifySession()`; wallet balance card (₹) with large prominent display; amber warning banner when balance < ₹100 ("Minimum balance ₹100 required to book rides"); "Add Money" button (opens modal with placeholder — no real payment); "Generate QR Code" button (opens QR dialog — lists confirmed bookings for creator to select); transaction history list: amount with +/− sign, type badge, timestamp, associated ride info; responsive: 1-column mobile, 2-column desktop
- [ ] T063 [US4] Create [components/QRCodeDialog.tsx](../../components/QRCodeDialog.tsx) — `'use client'`; shadcn Dialog; fetches QR data string via `generateQRData(bookingId)`; renders SVG QR code (use `qrcode` npm package or inline SVG generation); "Mark as Settled" button calls `markQRSettled(bookingId)`; instructions text "Show this QR to passenger for offline payment"
- [ ] T064 [P] [US4] Install `qrcode` and `@types/qrcode` packages for QR SVG generation in [package.json](../../package.json)

**Checkpoint**: US4 complete — wallet escrow cycle works fully. QR offline payment works. Test: create ride → join → hold funds → complete → release.

---

## Phase 7: User Story 5 — Ride History & Invoice Generation (Priority: P3)

**Goal**: Users see chronological ride history across all statuses; completed rides have downloadable PDF invoices.

**Independent Test**: Complete a ride end-to-end → open Ride History → Completed tab shows the ride → click Download Invoice → PDF downloads with correct details.

### Ride History Screen

- [ ] T065 [P] [US5] Create [app/(dashboard)/ride-history/page.tsx](../../app/(dashboard)/ride-history/page.tsx) — server component; `verifySession()`; query rides where user is creator OR passenger (via Booking); render 4 tabs (shadcn Tabs): Completed, Rejected, Created, Joined; each tab shows filtered ride cards with: route, date, status badge (colour-coded: green=COMPLETED, red=CANCELLED, amber=IN_PROGRESS, blue=OPEN), amount ₹ (agreed price if booking exists); "Download Invoice" button on completed rides (links to `/ride-history/[rideId]/invoice`)
- [ ] T066 [P] [US5] Create [lib/actions/invoice.actions.ts](../../lib/actions/invoice.actions.ts) — `'use server'`; `getInvoiceData(bookingId)`: `verifySession()`, verify caller is creator or passenger of booking, return structured invoice data (ride details, creator info, passenger info, agreedPrice, platformFee, total, createdAt)

### PDF Invoice

- [ ] T067 [P] [US5] Create [lib/invoice/InvoiceDocument.tsx](../../lib/invoice/InvoiceDocument.tsx) — `@react-pdf/renderer` Document component; styled with PDF-safe styles; sections: RideShare logo/header, Invoice # + date, Ride Details (origin→destination, departure, vehicle), Parties (Creator + Passenger names), Price Breakdown table (Ride Price row, Platform Fee row, Total row), footer "Thank you for riding with RideShare"
- [ ] T068 [US5] Create [app/api/invoice/[bookingId]/route.ts](../../app/api/invoice/[bookingId]/route.ts) — `export const dynamic = 'force-dynamic'`; GET handler; `verifySession()` (NextAuth `auth()`); call `getInvoiceData(bookingId)`; call `renderToBuffer(<InvoiceDocument data={...} />)`; return `new Response(buffer, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="invoice.pdf"' } })`
- [ ] T069 [US5] Create [app/(dashboard)/ride-history/[rideId]/invoice/page.tsx](../../app/(dashboard)/ride-history/[rideId]/invoice/page.tsx) — server component; `await params`; fetch invoice data; render HTML invoice preview (clean layout: header, table, totals); "Download PDF" button (href to `/api/invoice/[bookingId]?bookingId=...`); "Back to Ride History" link

**Checkpoint**: US5 complete — ride history fully browsable. PDF invoice downloads correctly. Test independently from a completed booking.

---

## Phase 8: Real-Time Wiring

**Purpose**: Connect Socket.io events between server actions and the client so notifications appear live without page refresh.

- [ ] T070 Add Socket.io event handlers to [server.ts](../../server.ts): `connection`, `join-user-room` (socket joins `user:{userId}` room), `join-ride-room` (socket joins `ride:{rideId}` room), `disconnect` (cleanup logging)
- [ ] T071 Verify `global.io.to('user:{userId}').emit(...)` calls in all server actions that create notifications (ride-request-new, request-updated, ride-status-changed)
- [ ] T072 Update [hooks/useSocket.ts](../../hooks/useSocket.ts) — on `ride-request-new`: push notification "New join request from {passengerName}"; on `request-updated`: push notification with action result; on `ride-status-changed`: push notification with new status; all push to `useNotificationStore`
- [ ] T073 Update [components/Navbar.tsx](../../components/Navbar.tsx) — subscribe to `useNotificationStore`; show unread count badge on bell icon; clicking bell opens a dropdown with last 5 notifications + "Mark all read" action

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Loading states, error boundaries, responsive audit, edge-case UI, and accessibility.

- [ ] T074 [P] Create `loading.tsx` for `/create-ride`, `/find-ride`, `/ride-requests`, `/wallet`, `/ride-history` routes — skeleton card UIs
- [ ] T075 [P] Create `error.tsx` for `/find-ride`, `/dashboard`, `/wallet` route segments — error boundary with retry button
- [ ] T076 [P] Add `"Only 1 seat available"` amber badge to [components/RideCard.tsx](../../components/RideCard.tsx) and ride detail page when `availableSeats === 1`
- [ ] T077 [P] Add `"First Come First Serve"` label to [app/(dashboard)/ride-requests/page.tsx](../../app/(dashboard)/ride-requests/page.tsx) at top of each ride's request list
- [ ] T078 [P] Add sticky "Request Ride" CTA on mobile in [app/(dashboard)/find-ride/[rideId]/page.tsx](../../app/(dashboard)/find-ride/[rideId]/page.tsx) — `fixed bottom-4 left-4 right-4 lg:hidden`
- [ ] T079 [P] Add sticky "Create Account" CTA on mobile in [app/(auth)/sign-up/page.tsx](../../app/(auth)/sign-up/page.tsx) — `fixed bottom-4 left-4 right-4 sm:hidden`
- [ ] T080 [P] Verify insufficient-balance error surfaces in UI: update [app/(dashboard)/wallet/page.tsx](../../app/(dashboard)/wallet/page.tsx) to show inline error when booking fails due to low balance
- [ ] T081 [P] Handle ride cancellation: add "Cancel Ride" action in ride detail page → calls `updateRideStatus(id, 'CANCELLED')` → triggers `refundFunds` for all HELD bookings of that ride
- [ ] T082 [P] Add `not-found.tsx` for `/find-ride/[rideId]` — "Ride not found" with back button
- [ ] T083 Responsive audit — verify all screens at 375px, 768px, 1024px, 1440px: no horizontal scroll, sidebar collapses on mobile/tablet, grid reflows from 1→2→3 columns, all CTAs reachable
- [ ] T084 Final: run `npm run build` and resolve all TypeScript/ESLint errors; verify `npm run dev` starts cleanly; smoke-test full user loop (register → sign in → create ride → join → negotiate → complete → download invoice)

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1: Setup          → No dependencies, start immediately
Phase 2: Foundational   → Depends on Phase 1 (install complete)
Phase 3: US1 (P1)       → Depends on Phase 2 ✓
Phase 4: US2 (P1)       → Depends on Phase 2 ✓  [can run in parallel with Phase 3]
Phase 5: US3 (P2)       → Depends on Phase 2 ✓  [requires US1+US2 for full E2E test]
Phase 6: US4 (P2)       → Depends on Phase 2 ✓  [requires US2 Booking model]
Phase 7: US5 (P3)       → Depends on Phase 2 ✓  [requires US1+US2 for completed rides]
Phase 8: Real-time      → Depends on Phases 3–6 (actions must exist)
Phase 9: Polish         → Depends on Phases 3–7 (screens must exist)
```

### User Story Dependencies

- **US1** (Create Ride, P1): No dependencies on other stories — implement first
- **US2** (Find & Request Ride, P1): Needs US1 to have rides to discover; auth screens are part of US2
- **US3** (Manage Requests & Negotiate, P2): Needs US2 join requests to manage
- **US4** (Wallet & QR, P2): Needs US2's Booking creation; Booking model is foundational (Phase 2)
- **US5** (History & Invoice, P3): Needs completed ride data from US1+US2+US3

### Parallel Opportunities Within Phases

| Phase | Parallel Group |
|---|---|
| Phase 1 | T004–T009 (all can run together after T001–T003) |
| Phase 2 | T015–T019 (DB models), T026–T032 (utilities + components) |
| Phase 3 | T040–T041 (ride actions), T038–T039 (layout) |
| Phase 4 | T045–T047 (auth screens), T048–T050 (ride discovery UI) |
| Phase 5 | T054–T055 (creator view), T057–T058 (passenger view) |
| Phase 6 | T059–T060 (wallet actions), T062–T064 (wallet UI + QR) |
| Phase 7 | T065–T066 (history screen + data), T067–T068 (PDF engine + API) |
| Phase 9 | T074–T082 (all polish tasks are independent) |

---

## Parallel Execution Examples

### User Story 1 — Create Ride (Phase 3)

```
Parallel batch 1 (after Phase 2 complete):
  → T038 app/(auth)/layout.tsx
  → T039 app/(dashboard)/layout.tsx
  → T040 lib/actions/ride.actions.ts (createRide)
  → T041 lib/actions/ride.actions.ts (getRides, getRideById)

Sequential after batch 1:
  → T042 app/(dashboard)/create-ride/page.tsx (depends on T040)
  → T043 lib/actions/ride.actions.ts (updateRideStatus)
  → T044 app/(dashboard)/find-ride/[rideId]/page.tsx (depends on T041, T043)
```

### User Story 2 — Find & Request Ride (Phase 4)

```
Parallel batch 1 (can start alongside US1):
  → T045 app/(auth)/sign-up/page.tsx
  → T046 lib/actions/auth.actions.ts (registerUser)
  → T047 app/(auth)/sign-in/page.tsx
  → T049 components/RideCard.tsx
  → T050 components/NegotiationModal.tsx

Sequential after batch 1:
  → T048 app/(dashboard)/find-ride/page.tsx (depends on T049, T050)
  → T051 lib/actions/request.actions.ts (createJoinRequest)
  → T052 lib/actions/request.actions.ts (respondToRequest)
  → T053 app/(dashboard)/dashboard/page.tsx
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL)
3. Complete Phase 3: User Story 1 (Create Ride)
4. Complete Phase 4: User Story 2 (Find & Request Ride)
5. **STOP and VALIDATE**: Two-user end-to-end flow (create ride → discover → request → accept)
6. Deploy demo

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. US1 → creators can publish rides (MVP slice 1)
3. US2 → passengers can discover + request (MVP slice 2 — full core loop)
4. US3 → price negotiation (differentiator)
5. US4 → wallet + QR payments (monetisation)
6. US5 → history + invoices (records)
7. Real-time wiring + polish → production-ready

---

## Notes

- **Never** allow a `JoinRequest` to be created on a ride the current user created (no self-joining)
- **Concurrency**: `respondToRequest` (accept) MUST use a DB transaction to atomically decrement `availableSeats` and create the `Booking` to prevent overbooking (SC-004)
- All server actions MUST call `verifySession()` as their first statement
- Next.js 16: `params` in pages/layouts are Promises — always `await params` before destructuring
- All dynamic GET route handlers need `export const dynamic = 'force-dynamic'`
- Custom `server.ts` disables Automatic Static Optimization — acceptable tradeoff for Socket.io
- [P] tasks = different files, no blocking dependency — safe to execute simultaneously
- Commit after each phase checkpoint for clean rollback points
