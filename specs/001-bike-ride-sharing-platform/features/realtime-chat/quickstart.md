# Quickstart: Realtime Chat Feature (Feature 002)

**Date**: 2026-04-24  
**Prerequisites**: Feature 001 base platform is running (see `specs/001-bike-ride-sharing-platform/quickstart.md`)

---

## 1. Environment Variables

No new environment variables are required. Chat uses the existing Socket.IO server and NextAuth session.

Verify these are set in `.env.local`:

```bash
NEXTAUTH_SECRET=...        # Required for JWT session decoding in socket handler
DATABASE_URL=...           # PostgreSQL connection string
NEXTAUTH_URL=http://localhost:3000
```

---

## 2. Database Migration

Add the `ChatMessage` model and update `JoinRequest`:

```bash
# From repo root
npx prisma migrate dev --name add-chat-messages

# Verify schema
npx prisma validate

# Optional: inspect in Prisma Studio
npx prisma studio
```

Expected output:

```
✔ Generated Prisma Client
✔ Applied migration 'add-chat-messages'
```

---

## 3. Start the Development Server

The custom Socket.IO server handles both Next.js and WebSocket traffic:

```bash
npm run dev
# or
npx tsx server.ts
```

The server runs on `http://localhost:3000`. Socket.IO is available on the same port.

---

## 4. Test the Chat Feature

### Manual Testing Flow

1. **Create two browser sessions** (use private/incognito for the second):
   - Session A: Sign in as a ride **creator**
   - Session B: Sign in as a **passenger**

2. **Passenger** (Session B): Go to **Find a Ride** → find an available ride → **Request to Join**

3. **Creator** (Session A): Go to **Ride Requests** → select the pending request

4. The **Chat Panel** should appear on the right side of the request detail.

5. Both users can now send messages in real time.

### Verify Socket Events (Browser DevTools)

Open DevTools → Network → WS → select the Socket.IO connection.

You should see:

- `chat:join-room` emitted when panel opens
- `chat:history` received with any existing messages
- `chat:message` received when the other user sends
- `chat:typing-indicator` when the other user is typing

---

## 5. Running Tests

### Unit Tests (Vitest)

```bash
npm run test
# or target chat tests only
npx vitest run --testPathPattern chat
```

### E2E Tests (Playwright)

```bash
# Requires dev server running
npx playwright test --grep "chat"
```

---

## 6. New Files Added by This Feature

| File                                      | Type              | Description                            |
| ----------------------------------------- | ----------------- | -------------------------------------- |
| `components/shared/ChatPanel.tsx`         | Client Component  | Main chat UI                           |
| `components/shared/ChatMessageBubble.tsx` | Client Component  | Message bubble                         |
| `components/shared/TypingIndicator.tsx`   | Client Component  | Typing animation                       |
| `hooks/useChat.ts`                        | Hook              | Socket.IO chat state                   |
| `stores/useChatStore.ts`                  | Zustand Store     | Unread counts, active room             |
| `lib/actions/chat.actions.ts`             | Server Actions    | History, unread count, system messages |
| `lib/socket/chatHandler.ts`               | Socket.IO Handler | Server-side event handlers             |

### Modified Files

| File                                       | Change                                                                        |
| ------------------------------------------ | ----------------------------------------------------------------------------- |
| `prisma/schema.prisma`                     | Added `ChatMessage` model, `MessageType` enum, updated `JoinRequest` + `User` |
| `server.ts`                                | Register `chatHandler` in `io.on("connection")`                               |
| `components/shared/RideRequestsClient.tsx` | Embed `ChatPanel` in request detail view                                      |
| `lib/validators.ts`                        | Add Zod schemas for socket payloads                                           |
| `types/domain.ts`                          | Add `ChatMessage`, `MessageType`, `ChatHistory` types                         |

---

## 7. Common Issues

| Issue                                  | Cause                                     | Fix                                                      |
| -------------------------------------- | ----------------------------------------- | -------------------------------------------------------- |
| Chat panel shows "Connecting…" forever | Socket.IO not running                     | Ensure `server.ts` is used (not `next dev`)              |
| `UNAUTHORIZED` error in chat           | Session cookie not passed in WS handshake | Check `NEXTAUTH_SECRET` is set; restart dev server       |
| Messages not appearing in real time    | Wrong room joined                         | Verify `joinRequestId` matches between client and server |
| Migration fails                        | Existing enum conflict                    | Run `npx prisma migrate reset` on dev DB (⚠️ loses data) |

---

## 8. Architecture Diagram

```
Browser (User A)                     Browser (User B)
     │                                    │
     │ socket.emit("chat:send-message")   │
     ▼                                    │
Socket.IO Server (server.ts)             │
     │                                    │
     ├─ chatHandler.ts                    │
     │   ├─ Validate session (NextAuth)   │
     │   ├─ Validate payload (Zod)        │
     │   ├─ Rate limit check              │
     │   ├─ db.chatMessage.create()       │
     │   └─ io.to("chat:{id}").emit()────►│
     │                                    │
     │                               socket.on("chat:message")
     │                                    │
     ▼                                    ▼
  State update                       State update
  (useChat hook)                     (useChat hook)
     │                                    │
     ▼                                    ▼
 ChatPanel re-renders              ChatPanel re-renders
```
