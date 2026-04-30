# Research: Realtime Chat Feature

**Feature ID**: 002  
**Date**: 2026-04-24  
**Phase**: 0 — Research & Unknowns Resolution

---

## 1. Socket.IO Room Scoping with Next.js 16

**Decision**: Per-join-request rooms named `chat:${joinRequestId}` alongside existing per-user rooms `user:${userId}`.

**Rationale**: Room isolation ensures only the two participants receive events. The existing `server.ts` already manages user rooms for ride notifications; adding chat rooms is additive and follows the same pattern.

**Pattern**:

```typescript
// In chatHandler.ts
socket.join(`chat:${joinRequestId}`);
io.to(`chat:${joinRequestId}`).emit("chat:message", messagePayload);
```

**Alternatives considered**:

- Private channels (socket-to-socket): Rejected — no persistent room; harder to handle reconnect.
- Namespace per feature: Rejected — adds complexity; a single namespace with routing rooms is sufficient.

---

## 2. Socket.IO Auth: Extracting userId in WebSocket Handshake

**Decision**: Read the NextAuth session cookie during the Socket.IO `connection` event using the existing `auth.ts` session utility.

**Rationale**: The existing `server.ts` already has access to the HTTP handshake object (`socket.handshake`). The NextAuth session cookie can be decoded server-side with `getServerSession` or by reading the `next-auth.session-token` cookie from the handshake headers.

**Pattern**:

```typescript
// server.ts — existing io.on("connection") handler
io.on("connection", async (socket) => {
  const sessionToken = socket.handshake.headers.cookie
    ?.split(";")
    .find((c) => c.trim().startsWith("next-auth.session-token="))
    ?.split("=")[1];

  // Decode / validate via NextAuth JWT helper
  const session = await getToken({
    req: socket.handshake as any,
    secret: process.env.NEXTAUTH_SECRET,
  });
  socket.data.userId = session?.sub ?? null;

  if (!socket.data.userId) {
    socket.disconnect(true);
    return;
  }

  registerChatHandlers(io, socket);
});
```

**Risk**: `getToken` from `next-auth/jwt` works with plain cookie values in Node.js context — verified in NextAuth 5 beta docs.

**Alternatives considered**:

- Auth token in socket `auth` payload: More explicit but requires client-side token management — more complex.
- Middleware-level auth: Same outcome; chosen to keep consistent with existing server.ts pattern.

---

## 3. Server Action + Socket.IO Dual-Channel Pattern

**Decision**: Server Actions handle the **initial page load** (message history); Socket.IO handles **all live events** (new messages, typing, presence, read receipts).

**Rationale**:

- Server Actions are the idiomatic Next.js 16 data-fetching mechanism; they run on the server and integrate with Prisma naturally.
- Socket.IO handles sub-second latency requirements that HTTP cannot match.
- Separating concerns avoids dual-writing or cache invalidation complexity.

**Pattern**:

```typescript
// ChatPanel.tsx — initial load
const history = await getChatMessages(joinRequestId); // Server Action

// useChat.ts — live updates
socket.on("chat:message", (msg) => setMessages((prev) => dedup([...prev, msg])));
```

**Alternatives considered**:

- Pure Socket.IO (history via socket `chat:history` event): Valid but adds latency on initial open; Server Action is faster for SSR.
- SWR/React Query polling: Rejected — violates realtime < 2 s requirement.

---

## 4. Typing Indicator Debounce Strategy

**Decision**: Client throttles `chat:typing` emit to max once per 2 seconds. Server auto-clears typing state after 5 seconds of inactivity using `setTimeout` keyed by `${joinRequestId}:${userId}`.

**Rationale**: Prevents flooding the server with per-keystroke events while keeping UX responsive.

**Pattern**:

```typescript
// useChat.ts
const typingTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

const handleTyping = () => {
  socket.emit("chat:typing", { joinRequestId, userId, isTyping: true });
  clearTimeout(typingTimeoutRef.current);
  typingTimeoutRef.current = setTimeout(() => {
    socket.emit("chat:typing", { joinRequestId, userId, isTyping: false });
  }, 2000);
};
```

```typescript
// chatHandler.ts (server)
const typingTimers = new Map<string, ReturnType<typeof setTimeout>>();

socket.on("chat:typing", (payload) => {
  const key = `${payload.joinRequestId}:${payload.userId}`;
  clearTimeout(typingTimers.get(key));
  // Forward to room (excluding sender)
  socket
    .to(`chat:${payload.joinRequestId}`)
    .emit("chat:typing-indicator", { ...payload, userName });
  if (payload.isTyping) {
    typingTimers.set(
      key,
      setTimeout(() => {
        socket
          .to(`chat:${payload.joinRequestId}`)
          .emit("chat:typing-indicator", { ...payload, isTyping: false });
        typingTimers.delete(key);
      }, 5000),
    );
  } else {
    typingTimers.delete(key);
  }
});
```

---

## 5. Message Pagination Strategy

**Decision**: Offset-based pagination (page + pageSize) for initial implementation; cursor-based (`createdAt` + `id`) for v2 if performance degrades.

**Rationale**: The expected conversation length is short (< 200 messages for a single ride negotiation). Offset pagination is simpler and sufficient. The Prisma index on `(joinRequestId, createdAt)` makes the query fast.

**Query**:

```typescript
const messages = await db.chatMessage.findMany({
  where: { joinRequestId },
  orderBy: { createdAt: "asc" },
  skip: (page - 1) * PAGE_SIZE,
  take: PAGE_SIZE,
  include: { sender: { select: { id: true, name: true, image: true } } },
});
```

**Initial page size**: 50 messages (covers all typical negotiations in one load).

**Alternatives considered**:

- Cursor pagination: More scalable but adds complexity; deferred to v2.
- Load all messages: Rejected — unbounded query for long-lived rooms.

---

## 6. Zod Validation for Socket Payloads

**Decision**: Define Zod schemas for all client-emitted socket payloads in `lib/validators.ts` (existing file). Apply `.parse()` in `chatHandler.ts` before any Prisma write.

**Rationale**: Socket.IO payloads are untrusted client input. Zod provides runtime type safety consistent with the rest of the codebase.

**Schema example**:

```typescript
export const SendMessagePayloadSchema = z.object({
  joinRequestId: z.string().cuid(),
  content: z.string().min(1).max(1000).trim(),
  messageType: z.enum(["TEXT", "COUNTER_OFFER", "ACCEPT_OFFER", "REJECT_OFFER"]),
  metadata: z.object({ offerAmount: z.number().positive().optional() }).optional(),
});
```

---

## 7. XSS Prevention

**Decision**: Sanitize `content` on the server before writing to the database. React's JSX auto-escapes rendered text, providing a second layer.

**Rationale**: Defense in depth. Content stored in DB must be clean for any future non-React consumers (e.g., invoice PDFs, notifications).

**Approach**:

- Strip HTML tags: `content.replace(/<[^>]*>/g, "")` (simple; sufficient since markdown is not supported in MVP).
- Max length enforced by Zod (1 000 chars).
- Library consideration: `DOMPurify` on server (via JSDOM) is overkill for plain-text messages — simple regex strip is sufficient.

---

## 8. Auto-Scroll UX

**Decision**: Auto-scroll to bottom only when the user is already at (or near) the bottom of the chat thread (within 100 px of `scrollHeight`).

**Rationale**: Prevents jarring scroll hijacking when the user is reading older messages.

**Pattern**:

```typescript
const isNearBottom = () => {
  const el = chatRef.current;
  if (!el) return false;
  return el.scrollHeight - el.scrollTop - el.clientHeight < 100;
};

useEffect(() => {
  if (isNearBottom()) {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: "smooth" });
  }
}, [messages]);
```

---

## 9. Reconnect & Message Deduplication

**Decision**: On reconnect, `useChat` re-joins the room and re-fetches history via Server Action. New messages received over Socket.IO are deduplicated by `id`.

**Rationale**: Simple and correct. The Server Action provides ground truth; socket delivers only new messages after the last known `createdAt`.

**Deduplication**:

```typescript
setMessages((prev) => {
  const existingIds = new Set(prev.map((m) => m.id));
  return [...prev, ...newMessages.filter((m) => !existingIds.has(m.id))];
});
```

---

## 10. Unread Count + Zustand Store Design

**Decision**: `useChatStore` holds a `Record<joinRequestId, number>` unread count map. Updated optimistically on `chat:message` event if panel is not currently open for that request. Cleared when user opens `ChatPanel`.

**Rationale**: Unread count is pure client UI state — perfect for Zustand. The DB `isRead` field is the source of truth for persistence; the store is for the current session display.

---

## Summary of Decisions

| #   | Topic              | Decision                                       | Confidence |
| --- | ------------------ | ---------------------------------------------- | ---------- |
| 1   | Room naming        | `chat:${joinRequestId}`                        | High       |
| 2   | Socket auth        | `getToken` from `next-auth/jwt` on handshake   | High       |
| 3   | History load       | Server Action (initial) + Socket.IO (live)     | High       |
| 4   | Typing debounce    | 2 s client throttle + 5 s server auto-clear    | High       |
| 5   | Pagination         | Offset (page/50), cursor in v2                 | High       |
| 6   | Payload validation | Zod schemas in `lib/validators.ts`             | High       |
| 7   | XSS                | Server-side HTML strip + React JSX escape      | High       |
| 8   | Auto-scroll        | Scroll-lock: only when ≤ 100 px from bottom    | High       |
| 9   | Reconnect          | Re-join + Server Action re-fetch + dedup by id | High       |
| 10  | Unread count       | Zustand `useChatStore` client state            | High       |
