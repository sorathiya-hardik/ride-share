# Feature Specification: Bike Ride-Sharing Platform

**Feature Branch**: `001-bike-ride-sharing-platform`  
**Created**: 2026-03-30  
**Status**: Draft  
**Input**: User description: "This project is a responsive web-based bike ride-sharing platform designed to simplify short-distance travel by connecting riders and passengers in a seamless and efficient way. The platform allows users to create rides by specifying route, time, and price, while other users can discover available rides and request to join them. The system focuses on providing a clear and minimal user experience with transparent pricing, including a dynamic platform fee and the ability for users to negotiate ride prices. It also includes essential features such as ride request management, wallet tracking with QR-based offline payments, ride history, and invoice generation. The goal is to build a simple, consistent, and user-friendly application that works smoothly across devices, reduces friction in ride coordination, and establishes a foundation that can scale with additional features in the future."

## Design & UI _(Banani Design System)_

### Theme: Blue Minimal

The application uses a cohesive design system based on the "Blue Minimal" theme from Banani:

**Color Palette**:

- **Primary**: `#2563EB` (Blue) — Used for buttons, links, and primary actions
- **Background**: `#F9FAFB` (Light Gray) — Main app background
- **Card**: `#FFFFFF` (White) — Card and surface backgrounds
- **Foreground**: `#111827` (Dark Gray) — Primary text
- **Muted Foreground**: `#6B7280` (Medium Gray) — Secondary text and icons
- **Border**: `#E5E7EB` (Light Border) — Input borders and dividers
- **Success**: `#10B981` (Green) — For success states
- **Destructive**: `#EF4444` (Red) — For errors and destructive actions
- **Accent**: `#F59E0B` (Amber) — For warnings and highlights

**Typography**:

- Font Family: Inter (system fallback: sans-serif)
- Default Size: 15px for body text, 14px for labels

**Spacing & Radius**:

- Border Radius: `--radius-sm: 6px`, `--radius-md: 8px`, `--radius-lg: 12px`, `--radius-xl: 12px`
- Consistent 24px padding for cards and containers

### Implemented Screens

1. **Sign In** — Centered authentication card with:
   - Bike icon logo with "Welcome back" greeting
   - Email/Mobile number input with icon
   - Password input with show/hide toggle
   - "Remember me" checkbox
   - "Forgot password?" link
   - Sign In button
   - Link to Sign Up page

2. **Sign Up** — Centered registration card with:
   - BikeShare branding with bike icon
   - "Create an Account" heading with call-to-action
   - Full Name input field
   - Mobile Number input with +91 country code prefix
   - Email input (optional) with label indicator
   - Password input with show/hide toggle
   - Confirm Password input with show/hide toggle
   - Create Account button
   - Link to Sign In page
   - Success screen showing account creation confirmation

3. **Dashboard** — Main dashboard view with:
   - Personalized greeting based on time of day (Good morning/afternoon/evening)
   - Two action cards for primary actions:
     - Find a Ride: Search icon with call-to-action
     - Offer a Ride: Plus icon to create new ride
   - Upcoming Ride card (if booking exists):
     - Booking status badge
     - Route timeline with origin and destination
     - Departure time for each location
     - Visual timeline with primary (origin) and success (destination) color indicators
     - Agreed price display with platform fee breakdown
     - Available seats indicator
     - Rider profile with avatar placeholder and name
     - Action buttons: Cancel Ride and Message
   - Recent Activity list showing:
     - Wallet transactions (deposits, holds, releases, refunds)
     - Activity type icons (CheckCircle for completed rides, Wallet for deposits)
     - Transaction amounts with positive/negative indicators
     - Relative timestamps (Today, Yesterday, date)

4. **Create Ride** — Ride creation form with:
   - Header section with bike icon badge and "Offer a Ride" title
   - Descriptive subtitle: "Share your empty seat and earn while helping others..."
   - Pick-up Location input with blue MapPin icon
   - Drop-off Location input with green MapPin icon
   - Departure Date & Time input with Calendar icon
   - Price per Seat input with IndianRupee icon
   - Live earnings breakdown card (visible when price > 0):
     - Asking price display
     - Platform fee calculation with percentage
     - "You receive" amount in green
     - Light blue background (#EFF6FF) with border
   - Information note with bike icon explaining 1 pillion seat and fee deduction
   - Create Ride button with loading state and bike icon
   - All inputs use native HTML elements with icon integration
   - Focus states with 2px ring in primary/success colors
   - Proper spacing, typography, and color consistency with theme

### Layout Components (Required Implementation)

#### 1. Navbar (Top Header)

**Structure & Specifications** (based on Banani "Create Ride" design):

- **Height**: 64px (h-16) — sticky positioned at top with z-index
- **Background**: White (#FFFFFF) with bottom border (#E5E7EB, 1px)
- **Layout**: Flexbox with space-between alignment, 24px horizontal padding

**Left Section**:

- Hamburger menu button (mobile/tablet only, lg:hidden)
- BikeShare logo section (desktop only, hidden lg:flex):
  - Blue rounded box (w-8 h-8, bg: #2563EB, border-radius: 8px)
  - White Bike icon (20px, centered)
  - "BikeShare" text (18px, font-weight: 700, color: #111827)
  - Gap between icon and text: 10px
- Optional: Divider and page title (1px vertical line #E5E7EB, 24px margin)

**Right Section**:

- **Wallet Balance Pill**:
  - Background: #EFF6FF (light blue)
  - Text color: #2563EB (blue)
  - Border-radius: 16px (fully rounded)
  - Padding: 6px 16px
  - Font-weight: 600, font-size: 14px
  - Wallet icon (16px) with 8px gap before amount
  - Format: ₹1,040.00 with Indian number formatting
- **Notification Bell**:
  - Icon: BellIcon (20px)
  - Color: Muted gray with hover state
  - Badge: Red circle (#EF4444) with white text for unread count
  - Dropdown menu with notification list
- **User Avatar**:
  - Size: 36px circular
  - Background: #2563EB (blue)
  - Border: 2px solid #E5E7EB
  - Initials: White text, centered

**Current Implementation Status**: ❌ **Does NOT match Banani**

- Missing BikeShare logo on desktop
- Height is 56px instead of 64px
- Wallet pill uses slate colors instead of Banani blue (#EFF6FF, #2563EB)
- Border color not explicitly set to #E5E7EB

---

#### 2. Sidebar (Left Navigation)

**Structure & Specifications** (based on Banani "Create Ride" design):

- **Width**: 240px fixed
- **Background**: White (#FFFFFF)
- **Border**: Right border 1px solid #E5E7EB
- **Position**: Fixed left on desktop, slide-in overlay on mobile
- **Mobile Behavior** (< 1024px):
  - Slides in from left with 300ms cubic-bezier(0.25, 0.46, 0.45, 0.94) ease-out animation
  - Backdrop overlay with rgba(0, 0, 0, 0.4) opacity appears simultaneously
  - Dismissible by clicking backdrop or swiping right gesture
  - Hamburger button in navbar toggles visibility

**Logo Section** (Top):

- Same BikeShare branding as Navbar
- Blue box (w-8 h-8, bg: #2563EB, border-radius: 8px)
- White Bike icon (20px)
- "BikeShare" text (18px, font-weight: 700, color: #111827)
- Close button (mobile only) positioned on the right
- Border-bottom: 1px solid #E5E7EB

**Navigation Items**:

- Padding: 24px 16px for container, 8px gap between items
- Each item:
  - Flex layout with icon (20px) and label
  - Gap: 12px between icon and text
  - Padding: 10px 12px
  - Border-radius: 8px
  - Font-weight: 500, font-size: 14px

**Active State**:

- Background: #EFF6FF (light blue)
- Text color: #2563EB (blue)
- Icon color: #2563EB (blue)

**Inactive State**:

- Background: transparent
- Text color: #4B5563 (gray)
- Icon color: #4B5563 (gray)
- Hover: Background #F3F4F6 (light gray)

**Navigation Items** (in order):

1. Dashboard (LayoutDashboard icon)
2. Create Ride (PlusCircle icon)
3. Find Ride (Search icon)
4. Ride Requests (Users icon)
5. Ride History (History icon)
6. Wallet (Wallet icon)

**Logout Button** (Bottom):

- Separated by flex-spacer (margin-top: auto)
- Color: #EF4444 (red) for both icon and text
- Hover background: #FEF2F2 (light pink)

**Current Implementation Status**: ❌ **Does NOT match Banani**

- Background is slate-900 (dark) instead of white
- Text is white/light instead of gray
- Active state is blue-600 background instead of light blue (#EFF6FF)
- Missing BikeShare branding
- Completely wrong color scheme

---

#### 3. Footer

**Structure & Specifications** (based on Banani "Create Ride" design):

- **Layout**: Centered content with flexbox
- **Background**: White or background color (#F9FAFB)
- **Border**: Top border 1px solid #E5E7EB
- **Padding**: 24px vertical, 24px horizontal
- **Font-size**: 14px
- **Text color**: #6B7280 (muted gray)

**Content Structure**:

```
© 2025 BikeShare. All rights reserved.    Terms of Service    Privacy Policy
```

**Layout Details**:

- Centered alignment with justified spacing
- Gap: 24px between copyright and links section
- Copyright: Plain text with year
- Links:
  - Gap: 16px between links
  - Hover: Color changes to #111827 (foreground)
  - Cursor: pointer

**Current Implementation Status**: ⚠️ **Partially matches**

- Has footer but with "RideShare" branding instead of "BikeShare"
- Has BikeIcon which should be removed
- Layout needs to match Banani centered format exactly

---

#### 4. Overall Layout Structure

Based on Banani design system:

```
┌─────────────────────────────────────────┐
│           Navbar (64px)                 │
├──────────┬──────────────────────────────┤
│          │                              │
│ Sidebar  │    Main Content Area         │
│ (240px)  │    (flex-1, bg: #F9FAFB)     │
│          │                              │
│          │                              │
│          ├──────────────────────────────┤
│          │    Footer                    │
└──────────┴──────────────────────────────┘
```

**Viewport Behavior**:

- **Desktop (≥1024px)**: Sidebar visible, navbar shows logo
- **Mobile/Tablet (<1024px)**: Sidebar hidden (overlay when open), navbar shows only hamburger

**Background Colors**:

- App container: #F9FAFB (background)
- Cards/Sidebar/Navbar: #FFFFFF (white)
- Content area: #F9FAFB (background)

**Spacing Standards**:

- Main content padding: 32px 24px
- Card internal padding: 32px
- Form groups gap: 24px
- Input height: 44px
- Button height: 44px

---

### Component Implementation Checklist

To achieve Banani design compliance, the following updates are required:

**Assumptions**:

- Official brand name is **BikeShare** (not RideShare). All UI references must use BikeShare consistently.
- Platform fee is 10% of agreed ride price, charged to passengers at booking confirmation and deducted from creator payout upon ride completion.

**Navbar**:

- [ ] Update height from 56px (h-14) to 64px (h-16)
- [ ] Add BikeShare logo section (desktop only)
- [ ] Change wallet pill colors to #EFF6FF background, #2563EB text
- [ ] Set explicit border-bottom color to #E5E7EB
- [ ] Add wallet icon SVG to pill

**Sidebar**:

- [ ] Change background from slate-900 to white
- [ ] Update text colors from slate-100/white to gray (#4B5563)
- [ ] Change active state from blue-600 to light blue (#EFF6FF) background
- [ ] Update active text/icon color to #2563EB (blue)
- [ ] Add BikeShare logo section at top
- [ ] Add proper border-right: 1px solid #E5E7EB
- [ ] Update logout button to red (#EF4444) with light pink hover

**Footer**:

- [ ] Update branding from "RideShare" to "BikeShare"
- [ ] Remove BikeIcon, keep text only
- [ ] Center layout with "© 2025 BikeShare. All rights reserved."
- [ ] Add "Terms of Service" and "Privacy Policy" links
- [ ] Update colors to #6B7280 (muted)

**Typography**:

- [x] Inter font family already configured
- [ ] Verify 14px-15px base font size across components
- [ ] Ensure proper font-weight usage (500 for medium, 600 for semibold, 700 for bold)

**Color Palette Verification**:
All Tailwind classes should be replaced with explicit Banani hex values:

- `slate-*` → Replace with Banani colors
- `bg-slate-100` → `bg-[#EFF6FF]`
- `text-slate-700` → `text-[#2563EB]`
- `border` → `border-[#E5E7EB]`

---

## UI Behavior Specifications

### Sidebar Mobile Behavior

**Mobile/Tablet (< 1024px) Interaction**:

- **Opening**: Sidebar slides in from the left edge with 300ms cubic-bezier(0.25, 0.46, 0.45, 0.94) ease-out animation
- **Backdrop**: Semi-transparent overlay appears simultaneously with rgba(0, 0, 0, 0.4) opacity covering the entire viewport
- **Dismissal Methods**:
  - Click anywhere on the backdrop overlay
  - Swipe right gesture on the sidebar panel
  - Click the close button (X) in the sidebar header
- **Z-index**: Sidebar at z-50, backdrop at z-40 to ensure proper layering above main content
- **Body Scroll**: Prevent body scrolling when sidebar is open to avoid layout shifts

### Form Input Validation & Error Display

**Validation Timing & User Feedback**:

- **Initial Validation**: Triggered on blur (when user leaves a field)
- **Real-Time Corrections**: Once an error is displayed for a field, re-validate in real-time as the user types to provide immediate feedback when the error is corrected
- **Submit Validation**: On form submit attempt, validate all fields simultaneously and display all errors for untouched invalid fields
- **Error Display Format**:
  - Show validation messages below the input field
  - Use destructive color (#EF4444) for error text and border
  - Display error icon (AlertCircle) next to the message
  - Error message font-size: 13px
- **Success Feedback**: Once a previously invalid field passes validation, remove error styling and optionally show a subtle success indicator (green border)
- **Accessibility**: Error messages must be announced to screen readers and associated with inputs via aria-describedby

**Example Validation Scenarios**:

- Empty required field: "This field is required"
- Invalid email format: "Please enter a valid email address"
- Password mismatch: "Passwords do not match"
- Invalid mobile number: "Please enter a valid 10-digit mobile number"

### Empty States & No Data Display

**Empty State Pattern**:
When a screen or section has no data to display, show a contextual empty state with the following structure:

**Layout Components** (centered vertically and horizontally):

1. **Icon**: Relevant icon in muted color (#9CA3AF), size 48px-64px
2. **Heading**: Primary text explaining the empty state, font-size 18px, font-weight 600, color #111827
3. **Subtext**: Helpful explanation or guidance, font-size 14px, color #6B7280, max-width 400px
4. **Action Button**: Primary call-to-action button when applicable (e.g., "Create Your First Ride", "Top Up Wallet")

**Empty State Examples**:

**Find Ride (No Results)**:

- Icon: SearchX (search with X)
- Heading: "No rides found"
- Subtext: "Try adjusting your filters or search criteria. New rides are added frequently."
- Action: "Clear Filters" button

**Ride History (No Past Rides)**:

- Icon: History or Clock
- Heading: "No ride history yet"
- Subtext: "Your completed rides will appear here. Start by finding a ride or creating one to share!"
- Actions: Two buttons side-by-side — "Find a Ride" (primary), "Offer a Ride" (secondary)

**Wallet (Zero Balance)**:

- Icon: Wallet
- Heading: "Your wallet is empty"
- Subtext: "Add funds to your wallet to book rides instantly without payment delays."
- Action: "Top Up Wallet" button (primary, blue)

**Ride Requests (No Pending Requests)**:

- Icon: Users or UserCheck
- Heading: "No pending requests"
- Subtext: "When riders request to join your rides, they'll appear here for you to review."
- Action: None (informational only)

**Notifications (No New Notifications)**:

- Icon: Bell or BellOff
- Heading: "All caught up!"
- Subtext: "You have no new notifications. We'll notify you when something needs your attention."
- Action: None

**Design Consistency**:

- Maintain 32px gap between icon, heading, subtext, and action buttons
- Use card background (#FFFFFF) for empty states within sections
- Use page background (#F9FAFB) for full-page empty states
- Center alignment for all text elements
- Button follows standard sizing (44px height) and spacing (16px horizontal padding)

### Real-Time Data Synchronization

**WebSocket-Based Auto-Update (Socket.IO)**:
The application maintains a persistent WebSocket connection to provide real-time updates without requiring manual page refresh.

**Updated Data Types**:

- **Rides List**: New rides, seat availability changes, ride status updates
- **Join Requests**: New incoming requests, status changes (accepted/declined/counter-offer)
- **Notifications**: Real-time notification delivery for all platform events
- **Wallet Balance**: Instant balance updates on deposits, holds, releases, refunds

**Connection Behavior**:

- Establish WebSocket connection on user authentication
- Auto-reconnect on connection loss with exponential backoff
- Show connection status indicator (optional): subtle toast notification on disconnect/reconnect
- Queue events during disconnection and sync on reconnection

**Event Handling**:

- Subscribe to user-specific channels on connection (e.g., `user:${userId}:notifications`)
- Update UI components optimistically and confirm with server response
- Handle conflicts gracefully (e.g., concurrent updates resolved by server timestamp)

**Implementation Notes**:

- Use Socket.IO client library with React hooks (e.g., `useSocket`)
- Implement event listeners in relevant components/stores
- Clean up socket listeners on component unmount to prevent memory leaks
- Log socket events in development for debugging

---

### Database Schema

The User model in Prisma supports authentication with the following fields:

- `id` (String, unique): CUID identifier
- `name` (String): Full name of the user
- `mobile` (String, unique): 10-digit mobile number
- `email` (String, optional, unique): Email address
- `passwordHash` (String): Hashed password for authentication
- `walletBalance` (Decimal): User's current wallet balance
- `createdAt` (DateTime): Account creation timestamp

**Dashboard Data Requirements**:

- `Booking` model: Tracks confirmed rides with `paymentStatus`, `agreedPrice`, `platformFee`
- `WalletTransaction` model: Records all wallet activity with `type`, `amount`, `createdAt`
- `Ride` model: Contains ride details including `origin`, `destination`, `departAt`, `availableSeats`

All required fields and relations are already configured in the schema.

---

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Create and Publish a Ride (Priority: P1)

A user who owns a bike wants to offer seats to passengers for their upcoming trip. They create a new ride by specifying the origin, destination, departure time, number of available seats, and a per-seat price. The ride becomes discoverable by other users immediately after publishing.

**Why this priority**: This is the foundational action around which the entire platform operates — without ride creation, no other feature has value.

**Independent Test**: Can be fully tested by a single user creating a ride with all required fields and verifying it appears in the available rides list.

**Acceptance Scenarios**:

1. **Given** a logged-in user on the "Create Ride" screen, **When** they provide origin, destination, departure time, available seats, and price per seat and submit, **Then** the ride is saved and immediately visible in the ride discovery list.
2. **Given** a logged-in user creating a ride, **When** they omit a required field (e.g., destination) and leave that field (blur), **Then** the system surfaces a clear inline validation message below the field. Once an error is shown, the field re-validates in real-time as the user types to provide immediate feedback when the error is fixed. On submit attempt, all untouched invalid fields show their validation errors simultaneously.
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

- **Insufficient Wallet Funds**: When a passenger's wallet has insufficient funds at booking confirmation time, the system performs the balance check at the final confirmation step (after join request submission and acceptance). If the balance is insufficient, the system displays an error dialog showing: (1) current wallet balance, (2) required amount (ride price + platform fee), (3) shortfall amount, and (4) a "Top Up Wallet" button. The passenger must add funds before confirming the booking. The join request and acceptance flow proceed normally without balance checks.
- **Ride Cancellation After Acceptance**: If the ride creator cancels a ride after one or more passengers have been accepted and funds are held, all held funds are immediately refunded to the affected passengers' wallets. Each affected passenger receives a notification of the cancellation and refund. The ride status changes to "cancelled" and is removed from active listings.
- **Concurrent Seat Claims**: When two passengers simultaneously attempt to claim the last available seat, the system uses database-level locking to ensure only one booking succeeds. The first transaction to commit wins the seat. The second passenger receives an immediate error notification that the seat was just taken by another user, and their join request is automatically cancelled.
- **Expired Departure Time**: The system automatically filters out rides with past departure times from the discovery list. If a join request arrives for a ride whose departure time has already passed, the system rejects the request immediately with a clear error message: "This ride has already departed." Join request submissions are validated against current time before processing.
- **Duplicate QR Payment Scans**: Each QR code contains a unique transaction identifier. When a QR payment is scanned, the system checks if that specific transaction ID has already been marked as settled. If a duplicate scan is detected, the system shows a warning message: "This payment has already been recorded" with the original settlement timestamp. Only the first scan updates the payment status.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: Users MUST be able to register and log in using a mobile number (required, primary unique identifier) or email address and password.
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
- **FR-017**: The system MUST provide real-time data updates via WebSocket (Socket.IO) for dynamic content including rides list, join requests, notifications, and wallet balance, ensuring users see changes instantly without manual refresh.
- **FR-018**: The platform MUST be fully usable on both desktop and mobile screen sizes without loss of functionality.
- **FR-019**: The system MUST prevent overbooking by enforcing seat availability checks at the time of join request and acceptance.
- **FR-020**: Ride creators MUST be able to mark a ride as complete after the departure time, triggering the release of all held funds from passengers' wallets (minus the platform fee) to the creator's wallet and updating booking status to SETTLED.

### Key Entities

- **User**: A registered platform participant who can act as both a ride creator (rider) and a ride joiner (passenger). Key attributes: name, email, wallet balance.
- **Ride**: A trip offered by a ride creator. Key attributes: origin, destination, departure date/time, total seats, available seats, price per seat, status (open / full / in-progress / completed / cancelled).
- **Join Request**: A passenger's intent to join a ride. Key attributes: requesting user, target ride, requested price, status (pending / counter-offered / accepted / declined / cancelled).
- **Booking**: A confirmed reservation linking a passenger to a ride. Key attributes: agreed price, seat count, payment status (held / settled / refunded).
- **Wallet Transaction**: A record of a credit or debit on a user's wallet. Key attributes: amount, type (booking hold / release / refund / top-up), timestamp, associated ride/booking.
- **Invoice**: A generated record for a completed ride. Key attributes: ride reference, participant details, price breakdown, platform fee, generation date.
- **Platform Fee**: A dynamic fee applied at the time of booking confirmation. Key attributes: percentage rate, computed absolute amount.

## Success Criteria _(mandatory)_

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
- Push or email notifications are out of scope; all notifications referenced are in-platform and delivered in real-time via WebSocket connections (Socket.IO) without requiring manual page refresh.
- Map-based route visualisation is out of scope for v1; origin and destination are entered as free-text location names.
- User identity verification (e.g., government ID, phone OTP) is out of scope for v1; standard email/password authentication is sufficient.
- The invoice format is a structured document (PDF) generated server-side; the exact visual design is handled during planning/implementation.
- All monetary values are treated as a single currency; multi-currency support is out of scope for v1.

## Clarifications

### Session 2026-03-31

- Q: On mobile/tablet devices (< 1024px), how should the sidebar behave when the hamburger menu is clicked? → A: Sidebar slides in from left over 300ms with ease-out animation, includes backdrop overlay with 40% black opacity, user can dismiss by clicking backdrop or swiping right to close
- Q: Form Input Validation & Error Display — When should form inputs be validated and how should errors be displayed to the user? → A: On-blur validation with real-time corrections after first error. Validate when user leaves a field (blur). Once an error is shown, re-validate in real-time as user types to give immediate feedback when error is fixed. Show all errors on submit attempt if any fields weren't touched.
- Q: Real-Time Data Updates & Synchronization — How should the application handle real-time updates when server data changes (e.g., new rides, booking requests, notifications, wallet balance)? → A: WebSocket Auto-Update using Socket.IO for real-time updates. All dynamic data (rides list, join requests, notifications, wallet balance) automatically updates via WebSocket events when server data changes. Users see changes instantly without manual refresh.
- Q: Empty States & No Data Display — How should empty states be displayed when there's no data (e.g., no rides found, no history, empty wallet)? → A: Contextual Empty States - Each screen shows a relevant icon, descriptive heading, helpful subtext explaining why it's empty, and a primary action button when applicable. Examples provided for Find Ride, Ride History, and Wallet screens.
- Q: Insufficient Wallet Funds — What happens when a passenger's wallet has insufficient funds to cover the ride price plus platform fee at confirmation time? → A: Check at booking confirmation with clear error dialog. Allow join request and acceptance flow normally. At final booking confirmation step (when funds would be deducted), check balance. If insufficient, show error dialog with current balance, required amount, shortfall, and "Top Up Wallet" button. User must resolve before confirming.
