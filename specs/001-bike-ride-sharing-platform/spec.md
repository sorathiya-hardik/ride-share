# Feature Specification: Bike Ride-Sharing Platform

**Feature Branch**: `001-bike-ride-sharing-platform`  
**Created**: 2026-03-30  
**Status**: Draft  
**Input**: User description: "This project is a responsive web-based bike ride-sharing platform designed to simplify short-distance travel by connecting riders and passengers in a seamless and efficient way. The platform allows users to create rides by specifying route, time, and price, while other users can discover available rides and request to join them. The system focuses on providing a clear and minimal user experience with transparent pricing, including a dynamic platform fee and the ability for users to negotiate ride prices. It also includes essential features such as ride request management, wallet tracking with QR-based offline payments, ride history, and invoice generation. The goal is to build a simple, consistent, and user-friendly application that works smoothly across devices, reduces friction in ride coordination, and establishes a foundation that can scale with additional features in the future."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create and Publish a Ride (Priority: P1)

A user who owns a bike wants to offer seats to passengers for their upcoming trip. They create a new ride by specifying the origin, destination, departure time, number of available seats, and a per-seat price. The ride becomes discoverable by other users immediately after publishing.

**Why this priority**: This is the foundational action around which the entire platform operates — without ride creation, no other feature has value.

**Independent Test**: Can be fully tested by a single user creating a ride with all required fields and verifying it appears in the available rides list.

**Acceptance Scenarios**:

1. **Given** a logged-in user on the "Create Ride" screen, **When** they provide origin, destination, departure time, available seats, and price per seat and submit, **Then** the ride is saved and immediately visible in the ride discovery list.
2. **Given** a logged-in user creating a ride, **When** they omit a required field (e.g., destination), **Then** the system surfaces a clear inline validation message and prevents submission.
3. **Given** a published ride, **When** the creator views their ride, **Then** they can see its current status (open, full, in-progress, completed) and all submitted join requests.

---

### User Story 2 - Discover and Request to Join a Ride (Priority: P1)

A user looking for a short-distance trip browses available rides, filters them by route or time, selects a ride that fits their needs, and sends a join request to the ride creator. They receive confirmation once the creator accepts or declines.

**Why this priority**: Equally foundational to ride creation — the platform's core value loop is the rider-passenger match.

**Independent Test**: Can be fully tested end-to-end by one user creating a ride and a second user discovering and requesting to join it, without any payment or history features needed.

**Acceptance Scenarios**:

1. **Given** an unauthenticated visitor, **When** they access the ride discovery page, **Then** they can browse available rides but must register or log in to send a join request.
2. **Given** a logged-in passenger, **When** they search or filter rides by origin/destination or time, **Then** only matching, still-open rides with available seats are shown.
3. **Given** a logged-in passenger viewing a ride, **When** they send a join request, **Then** the ride creator receives a notification and the passenger's request appears in the creator's request queue.
4. **Given** a ride creator, **When** they accept a join request, **Then** the passenger is notified, the available seat count decrements, and the passenger sees the ride in their upcoming trips.
5. **Given** a ride creator, **When** they decline a join request, **Then** the passenger is notified and the seat count remains unchanged.

---

### User Story 3 - Manage Ride Requests and Negotiate Price (Priority: P2)

A ride creator reviews incoming join requests from their request management dashboard. For any request, they can accept, decline, or propose a counter-price to the passenger. The passenger can accept or reject the counter-offer.

**Why this priority**: Adds operational control for ride creators and enables the negotiation mechanic that differentiates the platform.

**Independent Test**: Can be fully tested by creating a ride, submitting a join request, and exercising accept/decline/negotiate actions between two user accounts.

**Acceptance Scenarios**:

1. **Given** a ride creator with pending join requests, **When** they open the request management view, **Then** all pending requests are listed with the requester's profile and the originally requested price.
2. **Given** a ride creator reviewing a request, **When** they submit a counter-price, **Then** the passenger is notified with the new proposed price and given the option to accept or reject.
3. **Given** a passenger who received a counter-offer, **When** they accept, **Then** the seat is confirmed, the ride's accepted-price is recorded, and both parties are notified.
4. **Given** a passenger who received a counter-offer, **When** they reject, **Then** the request is cancelled and the seat remains available to other requesters.

---

### User Story 4 - Wallet Tracking and QR-Based Payment (Priority: P2)

Users maintain an in-platform wallet. When a ride is confirmed, the agreed-upon amount (plus a dynamic platform fee shown transparently before confirmation) is deducted from the passenger's wallet and held until ride completion, at which point it is released to the rider. Off-platform payments can be settled by the rider generating a QR code that the passenger scans offline.

**Why this priority**: Core to monetisation and trust; the dynamic fee and QR payment are explicitly required features.

**Independent Test**: Can be tested by funding a test wallet, confirming a ride, and verifying the correct balance deductions and fee transparency display.

**Acceptance Scenarios**:

1. **Given** a passenger confirming a seat, **When** they review the booking summary, **Then** the base ride price and the platform fee (shown as a percentage and absolute amount) are displayed separately before any deduction occurs.
2. **Given** a passenger confirming a seat, **When** they confirm, **Then** the total amount is deducted from their wallet and held in escrow until the ride is marked complete.
3. **Given** a completed ride, **When** the ride creator marks it as complete, **Then** the held amount (minus platform fee) is released to the creator's wallet.
4. **Given** a ride creator who prefers offline payment, **When** they generate a QR code for a confirmed passenger, **Then** the passenger can scan it to acknowledge payment outside the platform, and the ride is marked settled.
5. **Given** a user, **When** they view their wallet, **Then** they see their current balance, pending holds, and a transaction history.

---

### User Story 5 - Ride History and Invoice Generation (Priority: P3)

Users can view a complete history of rides they have created or participated in. For any completed ride, they can generate and download a formatted invoice.

**Why this priority**: Important for record-keeping and trust but does not block core ride coordination.

**Independent Test**: Can be fully tested by completing a ride end-to-end and verifying the historical record and invoice download.

**Acceptance Scenarios**:

1. **Given** a logged-in user, **When** they navigate to their ride history, **Then** they see a chronological list of all their past rides (as creator and as passenger) with status, date, route, and amount.
2. **Given** a completed ride in a user's history, **When** they request an invoice, **Then** the system generates a formatted document containing ride details, participant names, price breakdown, platform fee, and date.
3. **Given** a user downloading an invoice, **When** the download completes, **Then** the file is in a universally readable format (e.g., PDF) and contains all required fields.

---

### Edge Cases

- What happens when a passenger's wallet has insufficient funds to cover the ride price plus platform fee at confirmation time?
- What happens if the ride creator cancels a ride after one or more passengers have been accepted and funds are held?
- What happens if two passengers simultaneously attempt to claim the last available seat?
- How does the system handle a departure time that has already passed when a join request arrives?
- What happens if a QR payment is scanned more than once for the same transaction?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Users MUST be able to register and log in using an email address and password.
- **FR-002**: Logged-in users MUST be able to create a ride by providing origin, destination, departure date/time, number of available seats, and a per-seat price.
- **FR-003**: All users (including unauthenticated visitors) MUST be able to browse and search available rides by origin, destination, or departure time.
- **FR-004**: Logged-in users MUST be able to submit a join request for any open ride with available seats.
- **FR-005**: Ride creators MUST be able to view all join requests for their rides and individually accept or decline each request.
- **FR-006**: Ride creators MUST be able to propose a counter-price for any pending join request.
- **FR-007**: Passengers MUST be able to accept or reject a counter-price offer from a ride creator.
- **FR-008**: The system MUST display a dynamic platform fee (as both a percentage and absolute amount) to the passenger before they confirm a booking.
- **FR-009**: The system MUST deduct the confirmed booking amount from the passenger's wallet upon seat confirmation, holding it in escrow until ride completion.
- **FR-010**: The system MUST release held funds to the ride creator's wallet (minus the platform fee) when the ride is marked complete.
- **FR-011**: Ride creators MUST be able to generate a QR code for any confirmed passenger to facilitate offline payment acknowledgement.
- **FR-012**: Passengers MUST be able to scan a payment QR code to mark an offline payment as settled.
- **FR-013**: Users MUST be able to view their wallet balance, pending holds, and full transaction history.
- **FR-014**: Users MUST be able to view a chronological history of all rides they have created or joined.
- **FR-015**: Users MUST be able to generate and download an invoice for any completed ride they participated in.
- **FR-016**: The system MUST notify relevant users (in-platform) when a join request is received, accepted, declined, or a counter-offer is made.
- **FR-017**: The platform MUST be fully usable on both desktop and mobile screen sizes without loss of functionality.
- **FR-018**: The system MUST prevent overbooking by enforcing seat availability checks at the time of join request and acceptance.

### Key Entities

- **User**: A registered platform participant who can act as both a ride creator (rider) and a ride joiner (passenger). Key attributes: name, email, wallet balance.
- **Ride**: A trip offered by a ride creator. Key attributes: origin, destination, departure date/time, total seats, available seats, price per seat, status (open / full / in-progress / completed / cancelled).
- **Join Request**: A passenger's intent to join a ride. Key attributes: requesting user, target ride, requested price, status (pending / counter-offered / accepted / declined / cancelled).
- **Booking**: A confirmed reservation linking a passenger to a ride. Key attributes: agreed price, seat count, payment status (held / settled / refunded).
- **Wallet Transaction**: A record of a credit or debit on a user's wallet. Key attributes: amount, type (booking hold / release / refund / top-up), timestamp, associated ride/booking.
- **Invoice**: A generated record for a completed ride. Key attributes: ride reference, participant details, price breakdown, platform fee, generation date.
- **Platform Fee**: A dynamic fee applied at the time of booking confirmation. Key attributes: percentage rate, computed absolute amount.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can register, create a ride, and receive their first join request within 5 minutes of first visiting the platform.
- **SC-002**: A passenger can discover, request, and confirm a ride in under 3 minutes from the ride list page.
- **SC-003**: Fee transparency — 100% of booking confirmations display the platform fee breakdown before funds are deducted.
- **SC-004**: The platform correctly prevents overbooking in 100% of concurrent-seat-claim scenarios.
- **SC-005**: Users can generate and download a ride invoice within 10 seconds of requesting it on any completed ride.
- **SC-006**: All core user flows (create ride, request ride, manage requests, wallet, history) are fully functional on screen widths from 375 px (mobile) to 1440 px (desktop) without horizontal scrolling or loss of functionality.
- **SC-007**: New users can complete registration and navigate to create their first ride with zero support intervention.
- **SC-008**: Ride creators can resolve all pending join requests (accept/decline/counter) from a single view without navigating away.

## Assumptions

- Users are assumed to have a device with a modern web browser and internet access for all primary flows; the QR offline payment feature covers the exception where one party is temporarily offline.
- A user can serve as both a ride creator and a passenger on different rides simultaneously.
- The platform fee percentage is configured by the platform operator and may change over time, but is fixed at the moment of booking confirmation and displayed to the user before they confirm.
- Wallet top-up (adding funds) is out of scope for this specification; the initial wallet balance mechanism will be addressed in a separate feature.
- Push or email notifications are out of scope; all notifications referenced are in-platform (visible upon next app load or within the session).
- Map-based route visualisation is out of scope for v1; origin and destination are entered as free-text location names.
- User identity verification (e.g., government ID, phone OTP) is out of scope for v1; standard email/password authentication is sufficient.
- The invoice format is a structured document (PDF) generated server-side; the exact visual design is handled during planning/implementation.
- All monetary values are treated as a single currency; multi-currency support is out of scope for v1.
