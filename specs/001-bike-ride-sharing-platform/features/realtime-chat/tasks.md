# Tasks: Realtime Chat for Ride Negotiation (Feature 002)

**Input**: Design documents from `specs/001-bike-ride-sharing-platform/features/realtime-chat/`  
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅  
**Branch**: `001-bike-ride-sharing-platform`  
**Date**: 2026-04-24

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to ([US1]–[US4])
- Exact file paths included in every task description

---

## Phase 0: Constitution Gate (Pre-Implementation)

**Purpose**: Enforce docs-before-code and rationale evidence before implementation starts

- [x] T040 Verify Next.js 16 docs referenced for Server Actions, App Router boundaries, and async params in `node_modules/next/dist/docs/`; capture references in `specs/001-bike-ride-sharing-platform/features/realtime-chat/plan.md`
- [x] T041 Add implementation rationale entry in `CHANGELOG.md` documenting why selected patterns are Next.js 16 compliant

**Checkpoint**: Constitution Principle I evidence exists before code work

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Extend the existing Next.js/Prisma/Socket.IO project with the foundation needed for chat

- [x] T001 Add `ChatMessage`, `MessageType` enum, update `JoinRequest` + `User` in `prisma/schema.prisma`
- [x] T002 Run `npx prisma migrate dev --name add-chat-messages` and verify with `npx prisma validate`
- [x] T003 [P] Add `ChatMessage`, `ChatHistory`, `MessageType` domain types to `types/domain.ts`
- [x] T004 [P] Add Zod schemas for all socket payloads (`SendMessagePayloadSchema`, `JoinRoomSchema`, `MarkReadSchema`, `TypingSchema`) to `lib/validators.ts`

**Checkpoint**: Migration applied, types and validators in place — all subsequent phases can proceed

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Backend socket handler and server actions — required before any UI story can be wired up

**⚠️ CRITICAL**: No frontend user story work can be completed without this phase

- [x] T005 Create `lib/socket/chatHandler.ts` — export `registerChatHandlers(io, socket)` skeleton with all 5 event stubs (`chat:join-room`, `chat:leave-room`, `chat:send-message`, `chat:typing`, `chat:mark-read`)
- [x] T006 Implement `chat:join-room` in `lib/socket/chatHandler.ts` — validate participant via `db.joinRequest.findUnique`, `socket.join`, emit `chat:history` direct + `chat:presence` to room
- [x] T007 Implement `chat:send-message` in `lib/socket/chatHandler.ts` — Zod parse, HTML-strip content, rate-limit check (10/min Map), `db.chatMessage.create`, `db.joinRequest.update({ lastMessageAt })`, emit `chat:message` to room
- [x] T008 Implement `chat:typing` in `lib/socket/chatHandler.ts` — forward `chat:typing-indicator` to room (excluding sender), manage 5 s auto-clear `setTimeout` map keyed by `${joinRequestId}:${userId}`
- [x] T009 Implement `chat:mark-read` in `lib/socket/chatHandler.ts` — `db.chatMessage.updateMany` (only recipient's messages), emit `chat:read-receipt` to sender via `user:{senderId}` room
- [x] T010 Implement `chat:leave-room` in `lib/socket/chatHandler.ts` — `socket.leave`, clear typing timer, emit `chat:typing-indicator { isTyping: false }` + `chat:presence { isOnline: false }` to room
- [x] T011 Register `registerChatHandlers(io, socket)` in `server.ts` inside the existing `io.on("connection")` handler; add disconnect cleanup for typing timers
- [x] T012 [P] Create `lib/actions/chat.actions.ts` — implement `getChatMessages(joinRequestId, page?)`, `getUnreadMessageCount(joinRequestId)`, `sendSystemMessage(joinRequestId, content)` with `getServerSession` auth guard

**Checkpoint**: Backend fully wired — socket events persist to DB and broadcast correctly. Ready for all frontend stories.

---

## Phase 3: User Story 1 — Send & Receive Messages in Real Time (Priority: P1) 🎯 MVP

**Goal**: Ride creator and passenger can open a chat panel within the "Manage Requests" page and exchange plain-text messages that appear instantly on both sides.

**Independent Test**: Open two browser sessions (creator + passenger). Creator opens a pending request. Both see the `ChatPanel`. Passenger types a message → it appears on creator's screen in < 2 s and vice versa. Message is persisted in DB (`npx prisma studio` → ChatMessage table).

- [x] T013 [P] [US1] Create `components/shared/ChatMessageBubble.tsx` — own-message right-aligned blue bubble (`#2563EB`), other-message left-aligned white bubble with border; day separator pill; timestamp metadata; special card layout for `COUNTER_OFFER`/`ACCEPT_OFFER`/`REJECT_OFFER` types; apply Banani design tokens from `contracts/component-props.md`
- [x] T014 [P] [US1] Create `components/shared/TypingIndicator.tsx` — italic "{name} is typing..." text with CSS opacity transition for show/hide; `isVisible` prop controls animation
- [x] T015 [US1] Create `hooks/useChat.ts` — `UseChatProps`/`UseChatReturn` per `contracts/component-props.md`; join/leave room on mount/unmount; listen to `chat:message` (dedup by id), `chat:history`, `chat:typing-indicator`, `chat:presence`, `chat:read-receipt`; expose `sendMessage`, `sendTypingIndicator`, `markAsRead`, `loadMoreMessages`; implement auto-scroll threshold check (≤ 100 px from bottom)
- [x] T016 [P] [US1] Create `stores/useChatStore.ts` — Zustand store (`"use client"`) with `unreadCounts: Record<string, number>`, `activeRoomId: string | null`, actions `incrementUnread`, `clearUnread`, `setActiveRoom`; devtools middleware enabled
- [x] T017 [US1] Create `components/shared/ChatPanel.tsx` — `ChatPanelProps` per `contracts/component-props.md`; call `getChatMessages` Server Action for `initialMessages`; use `useChat` hook; render scrollable message thread with `ChatMessageBubble` list; `TypingIndicator`; online status dot in header; negotiation price summary grid (Original / Current / Counter); shadcn `Input` with 1000-char limit; Send `Button` (disabled when empty); counter-offer / accept / reject action buttons
- [x] T018 [US1] Update `components/shared/RideRequestsClient.tsx` — import and render `ChatPanel` in the request detail panel when a request is selected; pass `joinRequestId`, participant IDs, and price props; show unread badge from `useChatStore`

**Checkpoint**: US1 fully functional — two-way real-time messaging works end-to-end, messages persist, panel integrates into existing requests page

---

## Phase 4: User Story 2 — Online Presence & Typing Indicators (Priority: P2)

**Goal**: Ride creator can see which passengers are currently online. Both participants see a "typing..." indicator when the other is composing.

**Independent Test**: Two sessions — Session A starts typing → Session B sees "{name} is typing..." within 2 s. Stop typing 5 s → indicator disappears. Close Session A → Session B online dot turns grey.

- [x] T019 [US2] Wire `chat:presence` server → client in `lib/socket/chatHandler.ts` — emit on join and on disconnect (check no other sockets for user in room before emitting offline); store presence state per room in server-memory Map
- [x] T020 [P] [US2] Add `isOtherUserOnline` boolean to `useChat.ts` — update on `chat:presence` events; expose via `UseChatReturn`
- [x] T021 [P] [US2] Update online status dot in `components/shared/ChatPanel.tsx` — read `isOtherUserOnline` from `useChat`; apply `#10B981` (online) / `#9CA3AF` (offline) 8 px dot with 2 px white border in header
- [x] T022 [US2] Wire typing throttle in `components/shared/ChatPanel.tsx` — on input `onChange` call `sendTypingIndicator(true)`; debounce 2 s then call `sendTypingIndicator(false)`; clear on unmount

**Checkpoint**: US2 complete — presence and typing indicators visible in real time; US1 still works independently

---

## Phase 5: User Story 3 — Message History & Unread Counts (Priority: P2)

**Goal**: Full conversation history loads when panel opens. Older messages are loadable on demand. Unread counts show as badges on request cards.

**Independent Test**: Send 60 messages — close and reopen panel → last 50 load instantly. Click "Load earlier messages" → next 50 load. Send message while panel closed → request card badge shows "1". Open panel → badge clears.

- [x] T023 [US3] Implement `loadMoreMessages(page)` in `hooks/useChat.ts` — calls `getChatMessages(joinRequestId, page)` Server Action; prepends older messages to state; deduplicates by id; updates `hasMore` flag
- [x] T024 [P] [US3] Add "Load earlier messages" button to `components/shared/ChatPanel.tsx` — shown when `hasMore` is true; triggers `loadMoreMessages`; saves `scrollHeight` before prepend, restores scroll offset after
- [x] T025 [P] [US3] Wire `markAsRead` in `components/shared/ChatPanel.tsx` — call on panel open with all visible unread message IDs; call again on new `chat:message` event if panel is active; call `useChatStore.clearUnread`
- [x] T026 [US3] Increment unread count in `hooks/useChat.ts` — when `chat:message` arrives and `activeRoomId !== joinRequestId`, call `useChatStore.incrementUnread(joinRequestId)`
- [x] T027 [P] [US3] Add unread count badge to request cards in `components/shared/RideRequestsClient.tsx` — read `useChatStore.unreadCounts[request.joinRequestId]`; render shadcn `Badge` when count > 0

**Checkpoint**: US3 complete — history pagination works, unread badges update in real time; prior stories unaffected

---

## Phase 6: User Story 4 — Counter-Offer Flow via Chat (Priority: P2)

**Goal**: Creator sends a counter-offer directly in chat. Passenger accepts or rejects it. Outcomes update `JoinRequest.status` and appear as special message cards.

**Independent Test**: Creator sends counter-offer Rs 95 → passenger sees `COUNTER_OFFER` card with Accept/Reject. Passenger accepts → `JoinRequest.status = ACCEPTED`, system message "Offer of Rs 95 accepted" appears for both. Creator sends new offer → passenger rejects → system message "Offer rejected" appears.

- [x] T028 [US4] Add offer action buttons to `components/shared/ChatPanel.tsx` — "Send Counter-Offer" opens amount input; sends `chat:send-message` with `messageType: "COUNTER_OFFER"` and `metadata.offerAmount`; "Accept" / "Reject" buttons shown to recipient only; conditionally displayed based on `currentUserId` vs `otherUserId`
- [x] T029 [US4] Handle `ACCEPT_OFFER`/`REJECT_OFFER` in `lib/socket/chatHandler.ts` `chat:send-message` handler — after persisting message, update `JoinRequest.status` via `db.joinRequest.update`; call `sendSystemMessage` (e.g., "Offer of Rs 95 accepted"); emit `chat:status-update` event to room
- [x] T030 [P] [US4] Add `chat:status-update` server→client event to `lib/socket/chatHandler.ts` + `hooks/useChat.ts` — payload `{ joinRequestId, status, finalPrice? }`; client calls `onOfferAccepted`/`onOfferRejected` prop callbacks on `ChatPanel`
- [x] T031 [P] [US4] Render offer cards in `components/shared/ChatMessageBubble.tsx` — `COUNTER_OFFER`: offer amount card with Accept/Reject buttons for recipient; `ACCEPT_OFFER`: green accent "Accepted Rs {amount}"; `REJECT_OFFER`: red accent "Rejected"; `SYSTEM`: centered muted italic text

**Checkpoint**: US4 complete — full counter-offer negotiation flow works through chat; all prior stories unaffected

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Security hardening, error resilience, performance, privacy, and UX polish across all stories

- [x] T032 [P] Security audit `lib/socket/chatHandler.ts` — verify auth check is first operation in every handler; confirm HTML strip on `content`; confirm rate limit cannot be bypassed by reconnecting; confirm room authorization re-validates on every `chat:join-room` DB lookup
- [x] T033 [P] Add `chat:error` emission in all error paths of `lib/socket/chatHandler.ts` — `UNAUTHORIZED`, `VALIDATION_ERROR`, `RATE_LIMIT`, `SERVER_ERROR` codes; log server errors with request context
- [x] T034 [P] Add error toast in `hooks/useChat.ts` `chat:error` listener — display user-friendly message using sonner toast (`components/ui/sonner.tsx`); log details to console in development
- [x] T035 [P] Connection resilience in `hooks/useChat.ts` — on `socket disconnect` set `isConnected: false`; on `socket connect` re-join room and re-fetch history via `getChatMessages`; deduplicate messages after reconnect; surface reconnecting state in `components/shared/ChatPanel.tsx`
- [x] T036 [P] Accessibility in `components/shared/ChatPanel.tsx` and `components/shared/ChatMessageBubble.tsx` — add `role="log"` + `aria-live="polite"` on message list; ARIA labels on send button and input; keyboard navigation for action buttons
- [x] T037 [P] Update `CHANGELOG.md` — document Feature 002 additions: new files, schema changes, socket events
- [x] T038 Run `npx tsc --noEmit` — resolve any TypeScript errors across all new/modified files
- [x] T039 Validate end-to-end using `specs/001-bike-ride-sharing-platform/features/realtime-chat/quickstart.md` test flow
- [x] T042 Create unit tests in `tests/unit/chat-handler.test.ts` and `tests/unit/chat-actions.test.ts` for payload validation, participant authorization, XSS sanitization, and rate limits
- [x] T043 Create integration tests in `tests/integration/chat-flow.test.ts` for send/receive, history pagination, read receipts, typing indicators, and reconnect behavior
- [x] T044 Create Playwright E2E tests in `tests/e2e/realtime-chat.spec.ts` for two-user negotiation, offer accept/reject, and unread badge updates
- [x] T045 Add load test scenario in `tests/perf/chat-load.spec.ts` to validate 100 concurrent sockets and throughput benchmark reporting
- [x] T046 Add soft-delete implementation task in `prisma/schema.prisma` and `lib/actions/chat.actions.ts` for chat retention/audit safety
- [x] T047 Add GDPR export/delete task for chat data in `lib/actions/chat.actions.ts` and an API route under `app/api/` for user data access/removal flows

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 0 (Constitution Gate: T040–T041)
    └── Phase 1 (Setup: T001–T004)
        └── Phase 2 (Foundational: T005–T012)
            ├── Phase 3 (US1: T013–T018) ← MVP
            ├── Phase 4 (US2: T019–T022) — parallel with Phase 3 on backend; integrates into ChatPanel
            ├── Phase 5 (US3: T023–T027) — starts after Phase 2; integrates into ChatPanel (needs T017)
            └── Phase 6 (US4: T028–T031) — needs Phase 3 complete (ChatPanel must exist)
                └── Phase 7 (Polish: T032–T047)
```

### User Story Dependencies

| Story                 | Depends On                       | Can Parallel With                      |
| --------------------- | -------------------------------- | -------------------------------------- |
| US1 — Send/Receive    | Phase 2 complete                 | US2 backend (T019), US3 backend (T012) |
| US2 — Presence/Typing | Phase 2 + US1 `ChatPanel` (T017) | US3                                    |
| US3 — History/Unread  | Phase 2 + US1 `ChatPanel` (T017) | US2                                    |
| US4 — Counter-Offer   | US1 complete (T013–T018)         | US2, US3                               |

### Within Each User Story

- Types/schemas (Phase 1) before hooks and components
- Hook (`useChat`) before `ChatPanel`
- `ChatMessageBubble` + `TypingIndicator` + `useChatStore` can be built in parallel before `ChatPanel`
- `ChatPanel` before `RideRequestsClient` integration

---

## Implementation Strategy

**MVP** (Phases 0–3): End-to-end messaging demonstrable independently with constitution gate.  
**Increment 2** (Phases 4 + 5): Presence, typing, history, unread counts.  
**Increment 3** (Phase 6): Counter-offer negotiation flow.  
**Increment 4** (Phase 7): Testing, privacy, hardening, and accessibility — completed before merge.

---

## Task Count Summary

| Phase                        | Task Range | Count  | Story    |
| ---------------------------- | ---------- | ------ | -------- |
| Phase 0 — Constitution Gate  | T040–T041  | 2      | —        |
| Phase 1 — Setup              | T001–T004  | 4      | —        |
| Phase 2 — Foundational       | T005–T012  | 8      | —        |
| Phase 3 — US1 Send/Receive   | T013–T018  | 6      | US1 (P1) |
| Phase 4 — US2 Presence       | T019–T022  | 4      | US2 (P2) |
| Phase 5 — US3 History/Unread | T023–T027  | 5      | US3 (P2) |
| Phase 6 — US4 Counter-Offer  | T028–T031  | 4      | US4 (P2) |
| Phase 7 — Polish             | T032–T047  | 16     | —        |
| **Total**                    |            | **45** |          |

**Parallelizable tasks** (marked [P]): T003, T004, T012, T013, T014, T016, T020, T021, T024, T025, T027, T030, T031, T032, T033, T034, T035, T036, T037 — **19 of 45 tasks**
