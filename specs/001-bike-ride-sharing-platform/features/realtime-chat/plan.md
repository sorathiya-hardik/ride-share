# Implementation Plan: Realtime Chat for Ride Negotiation

**Branch**: `001-bike-ride-sharing-platform` | **Date**: 2026-04-24 | **Spec**: `specs/001-bike-ride-sharing-platform/features/realtime-chat/spec.md`  
**Input**: Feature specification from `/specs/001-bike-ride-sharing-platform/features/realtime-chat/spec.md`

---

## Summary

Enable bidirectional realtime chat between ride creators and passengers during the negotiation phase. The implementation embeds a `ChatPanel` inside the existing "Manage Requests" (`RideRequestsClient`) page, persists messages in a new `ChatMessage` Prisma model, and delivers them via the existing Socket.IO server (`server.ts`). Server Actions provide the REST fallback for message history; Socket.IO provides the live channel for delivery, typing indicators, presence, and read receipts.

---

## Technical Context

**Language/Version**: TypeScript 5+ (strict mode)  
**Primary Dependencies**: Socket.IO 4.8 (existing), Prisma 7.6 (existing), Next.js 16.2.1 App Router, React 19, Zustand 5.0, shadcn UI + Tailwind CSS v4, Zod 4.3  
**Storage**: PostgreSQL via Prisma — new `ChatMessage` model + `MessageType` enum; `lastMessageAt` added to `JoinRequest`  
**Testing**: Vitest (unit), Playwright (E2E)  
**Target Platform**: Web (desktop + mobile-responsive)  
**Project Type**: Full-stack Next.js feature addition  
**Performance Goals**: < 2 s message delivery p95; 95 % Socket.IO uptime  
**Constraints**: Rate limit 10 msg/min per user; max 1 000 chars per message; load last 50 messages on open  
**Scale/Scope**: Per-ride-request chat room; two participants; expected hundreds of concurrent rooms at peak

---

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design._

| Principle                         | Status  | Notes                                                                            |
| --------------------------------- | ------- | -------------------------------------------------------------------------------- |
| I. Docs Before Code               | ✅ PASS | Next.js 16 async params/Server Actions verified in research.md                   |
| II. Server Components by Default  | ✅ PASS | `ChatPanel` is Client Component (interactivity); history fetch via Server Action |
| III. Prisma Data Access           | ✅ PASS | All DB ops through Prisma; zero raw SQL                                          |
| IV. shadcn UI Component Contracts | ✅ PASS | All UI via shadcn primitives; props fully typed                                  |
| V. Type Safety Absolute           | ✅ PASS | Strict mode; Zod validates socket payloads; no `any`                             |
| VI. Zustand Client-Only           | ✅ PASS | Chat state in `useChatStore`; server data NOT duplicated                         |

**Gate Result**: ✅ PASSED — no violations. Proceed to Phase 0.

---

## Project Structure

### Documentation (this feature)

```text
specs/001-bike-ride-sharing-platform/features/realtime-chat/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
├── quickstart.md        ← Phase 1 output
├── contracts/
│   ├── socket-events.md ← Phase 1 output
│   └── component-props.md ← Phase 1 output
└── tasks.md             ← existing (Phase 2 output, pre-existing)
```

### Source Code (repository root — Next.js App Router)

```text
components/shared/
├── ChatPanel.tsx          # NEW — main chat UI (Client Component)
├── ChatMessageBubble.tsx  # NEW — individual message bubble
├── TypingIndicator.tsx    # NEW — animated typing status
└── RideRequestsClient.tsx # UPDATED — embed ChatPanel

hooks/
└── useChat.ts             # NEW — Socket.IO chat hook

stores/
└── useChatStore.ts        # NEW — Zustand chat state (unread counts, active room)

lib/
├── actions/
│   └── chat.actions.ts    # NEW — Server Actions (history, unread count)
└── socket/
    └── chatHandler.ts     # NEW — Socket.IO event handlers

prisma/
└── schema.prisma          # UPDATED — ChatMessage model + JoinRequest fields
```

**Structure Decision**: Single Next.js project (Option 1 variant). Chat is a self-contained feature module; no new top-level directories needed.

---

## Design Phases

### Phase 0: Research (Complete → see research.md)

| Unknown                                        | Resolution                                                                                                   |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Socket.IO room scoping with Next.js 16         | Per-request rooms `chat:${joinRequestId}`; handlers in `lib/socket/chatHandler.ts` registered in `server.ts` |
| Server Action + Socket.IO dual-channel pattern | Server Action for initial history load; Socket.IO for live events                                            |
| Typing indicator debounce strategy             | Throttle emit 2 s; server auto-clears after 5 s timeout                                                      |
| Message pagination approach                    | Offset/page-based pagination with page size 50 and "Load earlier messages" UI                                |
| Zod validation for Socket payloads             | Applied in socket handler before Prisma write                                                                |

### Phase 1: Design & Contracts (Complete → see data-model.md, contracts/)

- **Entity**: `ChatMessage` with `MessageType` enum
- **Updated**: `JoinRequest` → `lastMessageAt`, `chatMessages` relation
- **Contracts**: Socket event payloads, Server Action signatures, component props

### Phase 2: Implementation Tasks (→ tasks.md, pre-existing)

Tasks are broken into four sequential phases below. Dependencies and effort estimates are listed per phase.

---

## Implementation Phases

### Phase A — Database (Blocking: all other phases depend on this)

| Task                                                              | Effort | Risk                              |
| ----------------------------------------------------------------- | ------ | --------------------------------- |
| Add `ChatMessage` model + `MessageType` enum to `schema.prisma`   | 2 h    | Low                               |
| Add `lastMessageAt`, `chatMessages` to `JoinRequest`              | 0.5 h  | Low                               |
| Add indexes (`joinRequestId + createdAt`, `recipientId + isRead`) | 0.5 h  | Low                               |
| `prisma migrate dev --name add-chat-messages`                     | 1 h    | Medium (migration on live schema) |

**Phase A Total**: ~4 h  
**Risk**: Migration must not break existing rides/requests data — additive only.

---

### Phase B — Backend Socket.IO + Server Actions (Depends on Phase A)

| Task                                                                                     | Effort | Risk                 |
| ---------------------------------------------------------------------------------------- | ------ | -------------------- |
| `lib/socket/chatHandler.ts` — register all 5 client events                               | 4 h    | Medium               |
| Auth validation in handler (session cookie → userId)                                     | 1 h    | High (security gate) |
| Zod validation schemas for all socket payloads                                           | 1 h    | Low                  |
| Rate limiting (10 msg/min per user)                                                      | 1 h    | Low                  |
| `lib/actions/chat.actions.ts` — `getChatMessages`, `getUnreadCount`, `sendSystemMessage` | 3 h    | Low                  |
| Register `chatHandler` in `server.ts`                                                    | 0.5 h  | Low                  |
| Typing auto-clear timeout logic                                                          | 0.5 h  | Low                  |
| Unit tests (Vitest) for handler and actions                                              | 3 h    | Low                  |

**Phase B Total**: ~14 h  
**Risk**: Authorization logic is highest risk — must verify that only JoinRequest participants can join rooms. Must be reviewed carefully.

---

### Phase C — Frontend Components + Hook (Depends on Phase B for live data; can start UI shell from Phase A)

| Task                                                              | Effort | Risk                                            |
| ----------------------------------------------------------------- | ------ | ----------------------------------------------- |
| `useChat.ts` custom hook                                          | 3 h    | Medium                                          |
| `useChatStore.ts` Zustand store (unread counts)                   | 1.5 h  | Low                                             |
| `ChatMessageBubble.tsx` component (all 5 message types)           | 2 h    | Low                                             |
| `TypingIndicator.tsx` component                                   | 1 h    | Low                                             |
| `ChatPanel.tsx` main component                                    | 5 h    | Medium (complex state: scroll, read, reconnect) |
| Update `RideRequestsClient.tsx` to embed `ChatPanel`              | 2 h    | Low                                             |
| Online/offline status indicator in chat header                    | 1 h    | Low                                             |
| Unread message count badge on request cards                       | 1 h    | Low                                             |
| Banani design tokens: correct CSS variables, bubble radii, colors | 1.5 h  | Low                                             |

**Phase C Total**: ~18 h  
**Risk**: Auto-scroll on new message and "mark as read on visibility" are most complex interactions. Virtual scrolling deferred to v2.

---

### Phase D — Testing & Hardening (Depends on Phases B + C)

| Task                                                           | Effort | Risk   |
| -------------------------------------------------------------- | ------ | ------ |
| Vitest integration: socket event flow, DB persistence          | 4 h    | Low    |
| Playwright E2E: send/receive, counter-offer, typing indicator  | 6 h    | Low    |
| Security audit: XSS sanitization, rate limit bypass, room auth | 2 h    | High   |
| Connection resilience: reconnect, queue flush, offline UX      | 2 h    | Medium |
| Performance: 100 concurrent sockets load test                  | 2 h    | Low    |

**Phase D Total**: ~16 h

---

## Effort Summary

| Phase        | Effort    | Dependencies                                   |
| ------------ | --------- | ---------------------------------------------- |
| A — Database | 4 h       | None                                           |
| B — Backend  | 14 h      | Phase A                                        |
| C — Frontend | 18 h      | Phase A (can parallel with B for static shell) |
| D — Testing  | 16 h      | Phases B + C                                   |
| **Total**    | **~52 h** | Sequential A → B+C → D                         |

**Calendar estimate**: 3–4 weeks (1 developer, typical interrupt rate)

---

## Dependencies & Risks

### External Dependencies

| Dependency                         | Status                           | Risk                                                             |
| ---------------------------------- | -------------------------------- | ---------------------------------------------------------------- |
| Socket.IO server (`server.ts`)     | ✅ Exists                        | Low — extend, don't replace                                      |
| `useSocket` hook                   | ✅ Exists (`hooks/useSocket.ts`) | Low — reuse directly                                             |
| NextAuth session in socket context | ⚠️ Needs verification            | Medium — must extract userId from session cookie in WS handshake |
| Prisma `JoinRequest` model         | ✅ Exists                        | Low — additive fields only                                       |

### Identified Risks

| Risk                                      | Severity  | Mitigation                                                                                 |
| ----------------------------------------- | --------- | ------------------------------------------------------------------------------------------ |
| Socket auth (session cookie in WS)        | 🔴 High   | Read `server.ts` auth middleware; validate in `chatHandler.ts` before any DB op            |
| XSS via message content                   | 🔴 High   | Sanitize on server before DB write; React escapes on render                                |
| Room authorization bypass                 | 🔴 High   | Always re-validate participant via `db.joinRequest.findUnique` with `ride.creatorId` check |
| N+1 on message history with sender        | 🟡 Medium | Use Prisma `include: { sender: { select: { name: true } } }`                               |
| Auto-scroll fighting user scroll position | 🟡 Medium | Only auto-scroll when user is at bottom (within 100px threshold)                           |
| Reconnect message duplication             | 🟡 Medium | Deduplicate by `message.id` in `useChat` state                                             |
| Migration on production schema            | 🟡 Medium | Run `prisma migrate deploy` in CI; test on staging first                                   |
| Redis caching (spec mentions)             | 🟢 Low    | Deferred — not in MVP; server memory room list is sufficient initially                     |

---

## Constitution Post-Design Check

| Principle                    | Status | Notes                                                                                             |
| ---------------------------- | ------ | ------------------------------------------------------------------------------------------------- |
| Server Components by default | ✅     | `ChatPanel` correctly `"use client"`; page components remain Server Components                    |
| Zustand client-only          | ✅     | `useChatStore` only holds UI state (unread counts, active room ID); message list is local to hook |
| Prisma data access           | ✅     | `chat.actions.ts` uses `db.chatMessage.*` exclusively                                             |
| Type safety                  | ✅     | Zod schemas for all socket payloads; Prisma types propagated                                      |
| shadcn UI contracts          | ✅     | All new components use shadcn `Button`, `Input`, `Badge` primitives                               |
| No raw SQL                   | ✅     | Indexes defined in `schema.prisma` (`@@index`), not in migration SQL manually                     |

**Post-Design Gate**: ✅ PASSED
