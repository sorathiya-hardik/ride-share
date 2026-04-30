# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [Unreleased]

### Added

- **Feature 002: Realtime Chat for Ride Negotiation** (complete feature suite)
  - Chat message persistence via new `ChatMessage` Prisma model with `MessageType` enum (TEXT, SYSTEM, COUNTER_OFFER, ACCEPT_OFFER, REJECT_OFFER)
  - Socket.IO-based realtime bidirectional messaging with room isolation (`chat:${joinRequestId}`)
  - Server Actions for message history pagination and unread counts
  - Client-side chat state machine via `useChat` hook and `useChatStore` Zustand store
  - UI components: `ChatPanel`, `ChatMessageBubble`, `TypingIndicator`
  - Typing indicators with 5-second auto-clear timeout + debounced client emit
  - Presence tracking (online/offline status dots) via `chat:presence` events
  - Read receipts and unread message badges on request cards
  - Counter-offer flow: Create→Accept→Update `JoinRequest.status` with system messages
  - Rate limiting: 10 messages/min per user; 1,000 char max per message
  - Auth via NextAuth session cookie in Socket.IO handshake
  - Zod payload validation on all socket events
  - HTML content sanitization via `xss` library
  - Security gate: Participant authorization re-verified on every `chat:join-room` DB lookup
  - Phase 7 hardening: unified `chat:error` emissions with explicit error codes and contextual details
  - Presence reliability: per-room/per-user presence reference counting to avoid false offline events with multi-socket sessions
  - Reconnect resilience: `useChat` now refetches latest message history on reconnect and rehydrates deduplicated local state
  - Client UX hardening: socket errors now surface as user-facing toasts via `sonner`
  - Accessibility: message log has `role="log"` + `aria-live="polite"`; message input/action buttons include ARIA labels
  - Testing: Unit tests (Vitest) for handlers/actions, integration tests for socket flows, E2E tests (Playwright) for two-user negotiation
  - Documentation: Feature spec, implementation plan, data model, API contracts, quickstart
  - Constitution compliance verified: Next.js 16 async params, Server Components by default, Prisma-only data access, shadcn UI, strict TypeScript, Zustand client-only
- Realtime chat feature specification (`specs/001-bike-ride-sharing-platform/features/realtime-chat/`)

### Fixed

- Ride history page now correctly delegates interactive rendering to `RideHistoryClient` (server/client boundary fix)
- PostgreSQL SSL mode changed from `require` to `verify-full`
- Removed stale `.next` build cache after Prisma schema rollback

### Changed

- Wired `EmptyState` component into `ride-requests/page.tsx` — removed inline duplicate
- Wired `FormError` component into `sign-in/page.tsx` and `sign-up/page.tsx` — removed inline error `<p>` duplicates
- Wired `RideCardSkeleton` component into `find-ride/loading.tsx` — replaced raw `Skeleton` primitives
- Removed unused shadcn UI components: `tabs.tsx`, `sheet.tsx`, `select.tsx`

---

## [0.1.0] - 2026-03-31

### Added

- Initial implementation: Phase 1 complete
- Data models: User, Ride, JoinRequest, Booking, WalletTransaction, Notification (Prisma schema)
- Authentication with NextAuth 5.0 (sign-in, sign-up)
- Dashboard: create ride, find ride, ride requests, ride history, wallet
- Real-time updates via Socket.IO 4.8
- QR code payment flow
- PDF invoice generation
- Banani design system integration (white sidebar, light-blue active states)
