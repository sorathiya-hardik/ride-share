---
description: "Task list for bike ride-sharing platform implementation"
---

# Tasks: Bike Ride-Sharing Platform

**Feature**: 001-bike-ride-sharing-platform  
**Branch**: `001-bike-ride-sharing-platform`  
**Input**: Design documents from `/specs/001-bike-ride-sharing-platform/`  
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `- [ ] [ID] [P] [Story] Description with file path`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Project Initialization)

**Purpose**: Verify project structure and environment setup

**Status**: ✅ MOSTLY COMPLETE (project already initialized)

- [x] T001 Verify Next.js 16.2.1 installation and dependencies in package.json
- [x] T002 [P] Verify PostgreSQL connection and Prisma schema in prisma/schema.prisma
- [x] T003 [P] Verify environment variables in .env file (DATABASE_URL, NEXTAUTH_SECRET, QR_SECRET)
- [ ] T004 Run Prisma migrations to ensure database schema is up to date: \`npm run db:migrate\` (⚠️ Prisma Cloud DB unreachable - skipping for now)
- [x] T005 [P] Verify shadcn UI components installation in components/ui/
- [x] T006 [P] Verify Zustand stores configuration in stores/

---

## Phase 2: Foundational (Blocking Prerequisites) ⚠️ CRITICAL

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Banani Design Compliance (PRIORITY 1)

- [x] T007 [P] Define Banani CSS variables in app/globals.css with exact hex values (#2563EB, #EFF6FF, #F9FAFB, #E5E7EB, #111827, #6B7280, etc.)
- [x] T008 Update Navbar component in components/shared/Navbar.tsx: Change height to 64px, add BikeShare logo (desktop only), update wallet pill colors to #EFF6FF background with #2563EB text
- [x] T009 [P] Update Sidebar component in components/shared/Sidebar.tsx: Change background from slate-900 to white, update text colors to gray (#4B5563), change active state to #EFF6FF with #2563EB text, add BikeShare logo, update logout button to red (#EF4444)
- [x] T010 [P] Update Footer component in components/shared/Footer.tsx: Change branding from "RideShare" to "BikeShare", remove BikeIcon, center layout with copyright and links
- [x] T011a [P] Replace slate-\* classes in Navbar component (components/shared/Navbar.tsx) with Banani hex values, verify against ui-banani-compliance.md checklist
- [x] T011b [P] Replace slate-\* classes in Sidebar component (components/shared/Sidebar.tsx) with Banani hex values, verify against ui-banani-compliance.md checklist
- [x] T011c [P] Replace slate-\* classes in Footer component (components/shared/Footer.tsx) with Banani hex values, verify against ui-banani-compliance.md checklist
- [x] T011d [P] Replace slate-\* classes in Button components (components/ui/button.tsx) with Banani hex values
- [x] T011e [P] Replace slate-\* classes in Card components (components/ui/card.tsx, components/shared/RideCard.tsx) with Banani hex values
- [x] T011f [P] Replace slate-\* classes in Form components (components/shared/CreateRideForm.tsx, components/shared/CreateRideModal.tsx) with Banani hex values
- [x] T011g [P] Replace slate-\* classes in Dialog/Modal components (components/ui/dialog.tsx, components/shared/NegotiationModal.tsx, components/shared/QRCodeDialog.tsx) with Banani hex values

### Form Validation Infrastructure

- [x] T012 [P] Create useFormValidation hook in hooks/useFormValidation.ts with on-blur validation, real-time correction state tracking, and Zod integration
- [x] T013 [P] Create Zod validation schemas in lib/validators.ts: signUpSchema, signInSchema, createRideSchema, joinRequestSchema, negotiationSchema
- [x] T014 [P] Create form error display component in components/shared/FormError.tsx with #EF4444 destructive color and AlertCircle icon

### WebSocket Infrastructure

- [x] T015 Create custom Next.js server in server.ts with Socket.IO attached to HTTP server
- [x] T016 [P] Create Socket.IO configuration in lib/socket.ts with user room management and event handlers
- [x] T017 [P] Create useSocket hook in hooks/useSocket.ts with connection lifecycle management, auto-reconnection, and event listeners
- [x] T018 [P] Add Socket.IO event types to types/socket.d.ts for ride:new, ride:updated, request:new, request:updated, notification:new, wallet:update
- [x] T019 Update Zustand useUIStore in stores/useUIStore.ts to track socket connection state (socketConnected: boolean)

### Empty State Components

- [x] T020 [P] Create EmptyState component in components/shared/EmptyState.tsx with icon, heading, description, and optional action button
- [x] T021 [P] Create RideCardSkeleton component in components/shared/RideCardSkeleton.tsx for loading states
- [x] T021a [P] Implement Notifications empty state in notification dropdown showing "All caught up!" heading, "No new notifications" subtext, BellOff icon (48px), when notifications array is empty

### Authentication & Session

- [x] T022 [P] Implement NextAuth configuration in app/api/auth/[...nextauth]/route.ts with Prisma adapter and credentials provider
- [x] T023 [P] Create session utilities in lib/session.ts: getSession(), requireAuth()
- [x] T024 [P] Create Server Actions for auth in lib/actions/auth.actions.ts: signUp, signIn, signOut

### Database & Prisma

- [x] T025 [P] Verify Prisma Client singleton in lib/db.ts
- [x] T026 [P] Create platform fee calculation utility in lib/platformFee.ts with 10% fee calculation

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Create and Publish a Ride (Priority: P1) 🎯 MVP

**Goal**: Ride creators can create rides with origin, destination, departure time, available seats, and price. Rides become discoverable immediately.

**Independent Test**: Single user creates a ride with all required fields, verifies it appears in available rides list, sees real-time platform fee calculation, and validates on-blur form validation works correctly.

### Implementation for User Story 1

- [x] T027 [P] [US1] Update CreateRideModal component in components/shared/CreateRideModal.tsx to use useFormValidation hook with on-blur validation and real-time corrections
- [x] T028 [P] [US1] Implement Server Action createRide in lib/actions/ride.actions.ts with Zod validation, Prisma ride creation, Socket.IO event emission (ride:new), and path revalidation
- [x] T029 [US1] Update create-ride page in app/(dashboard)/create-ride/page.tsx to use useFormValidation hook with proper error handling and success redirect
- [x] T030 [P] [US1] Add live earnings breakdown calculation in CreateRideModal showing asking price, platform fee (10%), and "You receive" amount with #EFF6FF background
- [x] T031 [P] [US1] Implement getRides Server Action in lib/actions/ride.actions.ts to fetch open rides with creator info for discovery list
- [ ] T032 [US1] Test ride creation form validation: empty fields show errors on blur, real-time correction once error shown, all errors display on submit
- [ ] T033 [US1] Test Socket.IO ride:new event emitted after successful creation and received by other connected clients

**Checkpoint**: User Story 1 complete - ride creation working with validation, platform fee display, and real-time broadcast

---

## Phase 4: User Story 2 - Discover and Request to Join a Ride (Priority: P1) 🎯 MVP

**Goal**: Passengers can browse available rides, filter by route/time, view ride details, and submit join requests. Creators receive real-time notifications.

**Independent Test**: Two users - User A creates ride, User B discovers it via filters, views details, submits join request. User A receives real-time notification and sees request in queue.

### Implementation for User Story 2

- [ ] T034 [P] [US2] Implement FindRideFilters component in components/shared/FindRideFilters.tsx with origin, destination, date, and price range filters using useFormValidation
- [ ] T035 [P] [US2] Implement searchRides Server Action in lib/actions/ride.actions.ts with Prisma query filtering by origin, destination, date, price, status=OPEN, availableSeats>0, departAt>=now
- [ ] T036 [US2] Update find-ride page in app/(dashboard)/find-ride/page.tsx to await searchParams, call searchRides with filters, and display RideCard list with Suspense boundary
- [ ] T037 [P] [US2] Implement getRideById Server Action in lib/actions/ride.actions.ts fetching ride with creator, joinRequests, and bookings relations
- [ ] T038 [US2] Update ride detail page in app/(dashboard)/find-ride/[rideId]/page.tsx to await params, fetch ride details, and pass to RideDetailClient
- [ ] T039 [P] [US2] Implement RideDetailClient component in components/shared/RideDetailClient.tsx with ride info display and "Request to Join" button
- [ ] T040 [P] [US2] Implement submitJoinRequest Server Action in lib/actions/request.actions.ts with duplicate request check, Prisma creation, Socket.IO event (request:new) to creator, and notification creation
- [ ] T041 [US2] Add empty state to find-ride page using EmptyState component when no rides found showing "No rides found" with SearchX icon and "Clear Filters" action
- [ ] T042 [P] [US2] Add loading state to find-ride page in app/(dashboard)/find-ride/loading.tsx using RideCardSkeleton component
- [ ] T043 [US2] Test filter functionality: origin partial match, destination partial match, date filtering, price range filtering all work correctly
- [ ] T044 [US2] Test join request submission: duplicate prevention, real-time notification to creator via Socket.IO, request appears in creator's queue
- [ ] T045 [US2] Test unauthenticated users can browse rides but must sign in to submit join request

**Checkpoint**: User Story 2 complete - ride discovery, filtering, detail view, and join request submission working with real-time notifications

---

## Phase 5: User Story 3 - Manage Ride Requests and Negotiate Price (Priority: P2)

**Goal**: Ride creators review incoming join requests, can accept/decline/counter-offer. Passengers can accept/reject counter-offers. All actions trigger real-time notifications.

**Independent Test**: User A creates ride, User B submits request. User A sees request, proposes counter-price. User B receives notification, accepts counter-offer. Booking created, seat decremented.

### Implementation for User Story 3

- [ ] T046 [P] [US3] Implement getJoinRequests Server Action in lib/actions/request.actions.ts fetching requests for specific ride with passenger info
- [ ] T047 [P] [US3] Implement RideRequestsClient component in components/shared/RideRequestsClient.tsx displaying list of requests with passenger info, offered price, and action buttons
- [ ] T048 [US3] Update ride-requests page in app/(dashboard)/ride-requests/page.tsx fetching all requests for user's rides and passing to RideRequestsClient
- [ ] T049 [P] [US3] Implement RequestResponseClient component in components/shared/RequestResponseClient.tsx with Accept, Decline, and Counter Offer buttons
- [ ] T050 [P] [US3] Implement acceptJoinRequest Server Action in lib/actions/request.actions.ts with Prisma transaction: check availableSeats, verify wallet balance, create HOLD transaction, create booking, decrement seats, update request status, emit Socket.IO events (request:updated, wallet:update)
- [ ] T051 [P] [US3] Implement declineJoinRequest Server Action in lib/actions/request.actions.ts updating request status to DECLINED, emitting Socket.IO event, and creating notification
- [ ] T052 [P] [US3] Implement proposeCounterPrice Server Action in lib/actions/request.actions.ts updating request with counterPrice, status=COUNTER_OFFERED, emitting event, and creating notification
- [ ] T053 [P] [US3] Implement NegotiationModal component in components/shared/NegotiationModal.tsx with counter-price input form, validation, and submit action using useFormValidation
- [ ] T054 [P] [US3] Implement acceptCounterOffer Server Action in lib/actions/request.actions.ts (same logic as acceptJoinRequest but using counterPrice)
- [ ] T055 [P] [US3] Implement rejectCounterOffer Server Action in lib/actions/request.actions.ts updating request status to CANCELLED, emitting event, and creating notification
- [ ] T056 [US3] Add empty state to ride-requests page showing "No pending requests" with Users icon and informational text when requests array is empty
- [ ] T057 [P] [US3] Add loading state to ride-requests page in app/(dashboard)/ride-requests/loading.tsx using skeleton loader
- [ ] T058 [US3] Implement concurrent seat claim protection in acceptJoinRequest using Prisma SELECT FOR UPDATE lock on ride row to prevent race condition
- [ ] T059 [US3] Test accept flow: wallet balance checked, funds held, booking created, seats decremented, both users notified via Socket.IO in real-time
- [ ] T060 [US3] Test decline flow: request status updated, passenger notified, seats unchanged
- [ ] T061 [US3] Test counter-offer flow: passenger receives notification, can accept (booking created) or reject (request cancelled)
- [ ] T062 [US3] Test concurrent booking prevention: two passengers request last seat simultaneously, only one succeeds, other gets error

**Checkpoint**: User Story 3 complete - request management, negotiation, and booking confirmation working with race condition protection

---

## Phase 6: User Story 4 - Wallet Tracking and QR-Based Payment (Priority: P2)

**Goal**: Users maintain wallet balance, see transaction history, funds held on booking and released on completion. QR code generation for offline payment settlement.

**Independent Test**: User funds wallet (manual DB update for MVP), confirms booking (funds held), ride completes (funds released to creator minus fee). Creator generates QR, passenger scans, payment marked settled.

### Implementation for User Story 4

- [ ] T063 [P] [US4] Implement getWalletBalance Server Action in lib/actions/wallet.actions.ts fetching user walletBalance and last 50 transactions ordered by createdAt DESC
- [ ] T064 [P] [US4] Update wallet page in app/(dashboard)/wallet/page.tsx fetching wallet data and displaying balance, pending holds section (query HOLD transactions not yet RELEASED/REFUNDED, show total pending amount, list each hold with ride details and expected release date), transactions list, and QR section
- [ ] T065 [P] [US4] Create WalletTransaction component in components/shared/WalletTransaction.tsx displaying transaction with icon, type, amount (colored green/red), and timestamp
- [ ] T066 [P] [US4] Add empty state to wallet page showing "Your wallet is empty" with Wallet icon and "Top Up Wallet" action when balance is 0 and no transactions
- [ ] T067 [P] [US4] Add loading state to wallet page in app/(dashboard)/wallet/loading.tsx using skeleton loader
- [ ] T068 [P] [US4] Implement WalletQRSection component in components/shared/WalletQRSection.tsx listing creator's bookings with "Generate QR" buttons for HELD status bookings
- [ ] T069 [P] [US4] Implement generatePaymentQR Server Action in lib/actions/wallet.actions.ts creating QR payload with bookingId, amount, timestamp, and HMAC signature, returning data URL using qrcode library
- [ ] T070 [P] [US4] Implement QRCodeDialog component in components/shared/QRCodeDialog.tsx displaying QR code image for creator to show passenger with booking details
- [ ] T071 [P] [US4] Implement QRScannerDialog component in components/shared/QRScannerDialog.tsx with camera access using jsqr library, error handling for permissions denied, and onScanSuccess callback
- [ ] T072 [P] [US4] Implement scanPaymentQR Server Action in lib/actions/wallet.actions.ts parsing QR data, verifying HMAC signature, checking timestamp (<15 min), preventing duplicate scans, updating booking to SETTLED, creating RELEASE transaction to creator, emitting wallet:update event
- [ ] T073 [US4] Add wallet balance display to Navbar component showing live balance updated via Socket.IO wallet:update events
- [ ] T073a [P] [US4] Implement markRideComplete Server Action in lib/actions/ride.actions.ts: Verify ride status is IN_PROGRESS and departAt has passed, release all HELD booking funds to creator (minus platform fee), update booking paymentStatus to SETTLED, change ride status to COMPLETED, emit wallet:update events to all affected users
- [ ] T074 [US4] Add insufficient funds error handling in acceptJoinRequest: if wallet balance < agreedPrice + platformFee, return error with balance, required amount, shortfall, and "Top Up Wallet" action
- [ ] T075 [US4] Test wallet transaction display: HOLD shows negative amount in red, RELEASE shows positive in green, timestamps are relative (Today, Yesterday, date)
- [ ] T076 [US4] Test QR generation: unique transaction ID, valid HMAC signature, 15-minute expiry enforced
- [ ] T077 [US4] Test QR scanning: valid QR updates payment to SETTLED, duplicate scan shows error, tampered QR rejected, expired QR rejected
- [ ] T078 [US4] Test wallet balance real-time update via Socket.IO after booking, completion, refund

**Checkpoint**: User Story 4 complete - wallet tracking, QR payment generation/scanning, real-time balance updates working with security validations

---

## Phase 7: User Story 5 - Ride History and Invoice Generation (Priority: P3)

**Goal**: Users view complete ride history (created and joined), generate and download PDF invoices for completed rides.

**Independent Test**: User completes a ride, navigates to ride history, sees ride in list, clicks "Download Invoice", receives PDF with all details (ride info, participants, price breakdown, platform fee).

### Implementation for User Story 5

- [ ] T079 [P] [US5] Implement getRideHistory Server Action in lib/actions/ride.actions.ts fetching all rides where user is creator OR has booking, with status, date, route, amount info
- [ ] T080 [P] [US5] Update ride-history page in app/(dashboard)/ride-history/page.tsx fetching history and displaying list with ride info, status badges, and "View Invoice" links for completed rides
- [ ] T081 [P] [US5] Add empty state to ride-history page showing "No ride history yet" with History icon and two action buttons: "Find a Ride" and "Offer a Ride"
- [ ] T082 [P] [US5] Add loading state to ride-history page in app/(dashboard)/ride-history/loading.tsx using skeleton loader
- [ ] T083 [P] [US5] Create InvoiceDocument component in lib/invoice/InvoiceDocument.tsx using @react-pdf/renderer with ride details, participants, price breakdown, platform fee, date, and BikeShare branding
- [ ] T084 [P] [US5] Implement getInvoiceData Server Action in lib/actions/invoice.actions.ts fetching booking with ride, passenger, and creator relations, verifying user authorization (passenger or creator only)
- [ ] T085 [US5] Create invoice API route in app/api/invoice/[bookingId]/route.ts awaiting params, verifying authentication, fetching booking, rendering PDF with InvoiceDocument, and streaming to client with Content-Disposition header
- [ ] T086 [US5] Add "Download Invoice" button to ride history items calling API route /api/invoice/{bookingId}
- [ ] T087 [US5] Optimize invoice PDF generation for <10s response time: implement server-side caching of completed ride data using unstable_cache, use streaming PDF generation, test with realistic data volumes (100+ bookings)
- [ ] T087a [US5] Test PDF invoice generation: all fields present (ride details, participants, price breakdown, platform fee, date), PDF downloads successfully, only authorized users can access
- [ ] T087b [US5] Load test invoice generation: 100 concurrent requests complete within 10 seconds, verify caching reduces database queries
- [ ] T088 [US5] Test ride history filtering: shows rides created by user and rides with bookings, sorted by date DESC, status badges correct

**Checkpoint**: User Story 5 complete - ride history display and PDF invoice generation working with proper authorization

---

## Phase 8: Real-Time WebSocket Integration (All Stories)

**Purpose**: Integrate Socket.IO events across all user stories for real-time updates

- [ ] T089 [P] Implement ride:new event listener in useSocket hook updating useRideStore when new rides created
- [ ] T090 [P] Implement ride:updated event listener in useSocket hook updating ride details (availableSeats, status) in useRideStore
- [ ] T091 [P] Implement request:new event listener in useSocket hook showing toast notification to creator and updating request list if on ride-requests page
- [ ] T092 [P] Implement request:updated event listener in useSocket hook showing toast to passenger (accepted/declined/counter-offered) and updating request status
- [ ] T093 [P] Implement notification:new event listener in useSocket hook adding to useNotificationStore and showing toast with action link if applicable
- [ ] T094 [P] Implement wallet:update event listener in useSocket hook updating useAuthStore walletBalance and showing toast notification
- [ ] T095 [P] Add connection status indicator component in components/shared/ConnectionStatus.tsx showing "Reconnecting..." toast when socketConnected is false
- [ ] T096 Test Socket.IO reconnection: disconnect network, verify "Reconnecting..." shown, reconnect network, verify auto-join user room and data refresh

**Checkpoint**: Real-time updates working across all features via WebSocket

---

## Phase 9: Error Handling & Edge Cases (All Stories)

**Purpose**: Implement robust error handling for all edge cases defined in spec.md

- [ ] T097 [P] Implement insufficient funds error dialog in RideDetailClient showing current balance, required amount, shortfall, and "Top Up Wallet" button when acceptJoinRequest fails with 402 error
- [ ] T098 [P] Implement ride cancellation flow: Creator cancels ride → all HELD bookings refunded → passengers notified via Socket.IO → ride status set to CANCELLED → removed from discovery
- [ ] T099 [P] Implement concurrent seat claim error handling: Second passenger gets immediate error "This seat was just taken by another user" with request auto-cancelled
- [ ] T100 [P] Implement expired ride filtering: searchRides filters departAt < now, submitJoinRequest validates departAt >= now with error "This ride has already departed"
- [ ] T101 [P] Implement duplicate QR scan prevention in scanPaymentQR: Check transaction ID already settled, show error "This payment has already been recorded" with original timestamp
- [ ] T102 Test insufficient funds flow: Passenger with low balance attempts booking, sees error dialog with exact amounts, can click "Top Up Wallet"
- [ ] T103 Test ride cancellation flow: Creator cancels ride with bookings, all passengers refunded, notifications sent, ride removed from discovery
- [ ] T104 Test concurrent booking: Two users request last seat simultaneously via separate browsers, verify only one succeeds
- [ ] T105 Test expired ride handling: Ride with past departAt not shown in discovery, join request rejected with clear error
- [ ] T106 Test QR duplicate scan: Scan same QR twice, second scan shows warning with settlement timestamp

**Checkpoint**: All edge cases handled with clear error messages and graceful degradation

---

## Phase 10: Responsive Design & Accessibility (All Stories)

**Purpose**: Ensure mobile-first responsive design and WCAG 2.1 AA compliance

- [ ] T107 [P] Test mobile sidebar behavior: Hamburger opens sidebar with slide-in animation, backdrop overlay dismisses on click/swipe
- [ ] T108 [P] Test responsive breakpoints: All pages functional at 375px (mobile), 768px (tablet), 1024px (desktop), 1440px (large desktop) without horizontal scroll
- [ ] T109 [P] Test form inputs: All inputs 44px height touch-friendly, labels properly associated with for/id, error messages announced to screen readers via aria-describedby
- [ ] T110 [P] Test color contrast: All text meets 4.5:1 ratio (WCAG AA), focus states visible with 2px ring, active states distinguishable by color AND icon
- [ ] T111 [P] Test keyboard navigation: All interactive elements accessible via Tab, Enter/Space activate buttons, Escape closes modals, focus trap in dialogs
- [ ] T112 [P] Add aria-labels to icon-only buttons (hamburger menu, notification bell, close buttons)
- [ ] T113 Test screen reader: Navigate entire app with NVDA/JAWS, verify all actions announced, errors readable, form validation clear

**Checkpoint**: App fully responsive and accessible across devices and assistive technologies

---

## Phase 11: Polish & Cross-Cutting Concerns

**Purpose**: Final improvements, documentation, and validation before production

- [ ] T114 [P] Update README.md with project overview, setup instructions (link to quickstart.md), and contribution guidelines
- [ ] T115 [P] Update AGENTS.md with current implementation status and completed features
- [ ] T116 [P] Add favicon and BikeShare branding assets to public/
- [ ] T117 [P] Implement proper loading states for all Server Actions using React useTransition or form submission state
- [ ] T118 [P] Add toast notifications for all success/error states using Sonner library
- [ ] T119 [P] Code cleanup: Remove console.logs, unused imports, commented code across all files
- [ ] T120 [P] Performance optimization: Add Next.js Image component for any images, verify Server Components used where possible
- [ ] T121 [P] Security hardening: Verify all Server Actions validate inputs with Zod, check authentication/authorization, sanitize QR payloads
- [ ] T122 Run through quickstart.md validation: Fresh PostgreSQL database, run migrations, seed data, verify all flows work
- [ ] T123 [P] Create .env.example file with all required environment variables and placeholder values
- [ ] T124 Final verification: All Banani compliance checklist items marked complete, all user stories working end-to-end

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-7)**: All depend on Foundational phase completion
  - User stories can proceed in parallel (if staffed)
  - Or sequentially in priority order (US1 → US2 → US3 → US4 → US5)
- **WebSocket Integration (Phase 8)**: Can start after Phase 2 complete, runs in parallel with user stories
- **Error Handling (Phase 9)**: Depends on user stories being implemented (can start after Phase 3-4)
- **Responsive/A11y (Phase 10)**: Depends on UI components complete (can start after Phase 3-5)
- **Polish (Phase 11)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories (can run parallel with US1)
- **User Story 3 (P2)**: Depends on US2 (needs join requests) - Can start once US2 complete
- **User Story 4 (P2)**: Depends on US3 (needs bookings) - Can start once US3 complete
- **User Story 5 (P3)**: Depends on US4 (needs completed bookings with payments) - Can start once US4 complete

### Suggested MVP Scope

For fastest time-to-market, implement in this order:

1. **Phase 1-2**: Setup + Foundational (required for all)
2. **Phase 3**: User Story 1 - Create Ride (MVP foundation)
3. **Phase 4**: User Story 2 - Discover & Request (complete core loop)
4. **Phase 5**: User Story 3 - Manage Requests (enable acceptance)
5. **Phase 8** (partial): Basic Socket.IO events for US1-3
6. **Phase 9** (partial): Error handling for US1-3 edge cases
7. **Phase 10**: Responsive design verification

**Stop here for MVP demo** - This gives you a working ride-sharing platform where users can create rides, discover them, request to join, and creators can accept/decline requests with real-time notifications.

**Then add** (post-MVP):

- Phase 6: User Story 4 - Wallet & QR Payments
- Phase 7: User Story 5 - History & Invoices
- Phase 8-11: Complete all phases

### Parallel Opportunities

Within each phase, all tasks marked **[P]** can run in parallel:

**Phase 2 - Foundational** (max parallelization):

```bash
# Developer 1: Banani Compliance
T007, T008, T009, T010, T011

# Developer 2: Form Validation
T012, T013, T014

# Developer 3: WebSocket
T015, T016, T017, T018, T019

# Developer 4: Empty States & Auth
T020, T021, T022, T023, T024

# Developer 5: Database
T025, T026
```

**Phase 3 - User Story 1** (multiple devs):

```bash
# Developer 1: Form & Validation
T027, T030

# Developer 2: Server Actions
T028, T031

# Developer 3: Testing
T032, T033
```

**Phase 4 - User Story 2** (multiple devs):

```bash
# Developer 1: Filters & Search
T034, T035

# Developer 2: Detail View
T037, T038, T039

# Developer 3: Join Request
T040

# Developer 4: Empty/Loading States
T041, T042
```

---

## Total Task Count

- **Setup**: 6 tasks
- **Foundational**: 27 tasks (CRITICAL PATH) — includes Banani component-specific tasks and notifications empty state
- **User Story 1**: 7 tasks
- **User Story 2**: 12 tasks
- **User Story 3**: 17 tasks
- **User Story 4**: 17 tasks — includes markRideComplete and pending holds display
- **User Story 5**: 11 tasks — includes invoice performance optimization
- **WebSocket Integration**: 8 tasks
- **Error Handling**: 10 tasks
- **Responsive & A11y**: 7 tasks
- **Polish**: 11 tasks

**Total**: 133 tasks

### Tasks by User Story

- **US1** (Create Ride): 7 tasks - Core ride creation with validation and real-time broadcast
- **US2** (Discover & Request): 12 tasks - Discovery, filtering, detail view, join request
- **US3** (Manage Requests): 17 tasks - Request review, accept/decline/negotiate, booking creation
- **US4** (Wallet & QR): 17 tasks - Wallet tracking with pending holds, QR generation/scanning, payment settlement, ride completion
- **US5** (History & Invoices): 11 tasks - Ride history, PDF invoice generation with performance optimization

### Parallel Execution Estimate

With 5 developers working in parallel on independent tasks:

- **Phase 1**: ~1 hour (verification)
- **Phase 2**: ~3-4 days (critical path - Banani + WebSocket + validation)
- **Phase 3-4** (US1 + US2 in parallel): ~2-3 days
- **Phase 5** (US3): ~2-3 days (depends on US2)
- **Phase 6** (US4): ~3-4 days (depends on US3)
- **Phase 7** (US5): ~2 days (depends on US4)
- **Phase 8-10**: ~2-3 days (parallel with user stories)
- **Phase 11**: ~1-2 days (polish)

**Total Estimated Time**: ~15-20 working days with 5 developers (3-4 weeks)

**MVP Only** (Phase 1-5 + basic Phase 8-10): ~10-12 working days

---

## Implementation Strategy

### Incremental Delivery

1. **Week 1**: Phase 1-2 (Setup + Foundation) - All developers
2. **Week 2**: Phase 3-4 (US1 + US2) - Parallel implementation, MVP core loop complete
3. **Week 3**: Phase 5-6 (US3 + US4) - Request management + wallet/QR payments
4. **Week 4**: Phase 7 + Polish (US5 + finalization) - History, invoices, production readiness

### Test-Driven Development

For critical flows (booking, wallet, QR), write tests first:

- Contract tests for API endpoints (Server Actions)
- Integration tests for user journeys (ride creation → request → acceptance → booking)
- Edge case tests (concurrent booking, insufficient funds, expired rides)

### Quality Gates

After each phase:

1. ✅ All tasks complete and checked off
2. ✅ Manual testing of new features
3. ✅ Code review completed
4. ✅ No blocking errors in console
5. ✅ Responsive design verified at all breakpoints
6. ✅ Accessibility checked (keyboard nav, screen reader)

---

## Next Steps

1. **Review this tasks.md** with team and stakeholders
2. **Assign tasks** to developers based on expertise (frontend/backend/full-stack)
3. **Start with Phase 1** (verification) to confirm environment setup
4. **Begin Phase 2** (foundational) - highest priority, blocks all user stories
5. **Daily standups** to track progress and dependencies
6. **Use GitHub Issues** or project board to track task completion

**Ready to begin implementation!** 🚀
