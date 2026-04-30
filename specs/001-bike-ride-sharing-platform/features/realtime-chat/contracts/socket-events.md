# Socket Events Contract: Realtime Chat

**Feature ID**: 002  
**Date**: 2026-04-24

All events use Socket.IO 4.8. The server validates every incoming payload with Zod before processing.

---

## Room Convention

| Room                   | Members                   | Purpose                           |
| ---------------------- | ------------------------- | --------------------------------- |
| `chat:{joinRequestId}` | Ride creator + passenger  | Chat messages, typing, presence   |
| `user:{userId}`        | Single user (all sockets) | Personal notifications (existing) |

---

## Client → Server Events

### `chat:join-room`

Join the chat room for a specific join request. Server responds with `chat:history`.

```typescript
// Payload
interface JoinChatRoomPayload {
  joinRequestId: string; // cuid
}

// Zod schema
z.object({ joinRequestId: z.string().cuid() });
```

**Side effects**:

1. Validates user is ride creator OR passenger via DB lookup.
2. Calls `socket.join("chat:" + joinRequestId)`.
3. Emits `chat:history` (direct to caller).
4. Emits `chat:presence` to room with `{ userId, isOnline: true }`.
5. Emits `chat:error` with code `UNAUTHORIZED` if validation fails.

---

### `chat:leave-room`

Leave the chat room. Clears typing state.

```typescript
interface LeaveChatRoomPayload {
  joinRequestId: string;
}

z.object({ joinRequestId: z.string().cuid() });
```

**Side effects**:

1. `socket.leave("chat:" + joinRequestId)`.
2. Clears any pending typing timer for this user in this room.
3. Emits `chat:typing-indicator` `{ isTyping: false }` to room.
4. Emits `chat:presence` `{ isOnline: false }` to room if user has no other sockets in room.

---

### `chat:send-message`

Send a new message. Server persists to DB then broadcasts.

```typescript
interface SendMessagePayload {
  joinRequestId: string;
  content: string; // 1–1000 chars; HTML stripped server-side
  messageType: MessageType; // TEXT | COUNTER_OFFER | ACCEPT_OFFER | REJECT_OFFER
  metadata?: {
    offerAmount?: number; // Required when messageType !== TEXT
  };
}

z.object({
  joinRequestId: z.string().cuid(),
  content: z.string().min(1).max(1000).trim(),
  messageType: z.enum(["TEXT", "COUNTER_OFFER", "ACCEPT_OFFER", "REJECT_OFFER"]),
  metadata: z.object({ offerAmount: z.number().positive() }).optional(),
});
```

**Side effects**:

1. Rate limit check: 10 messages per user per minute (server-side map).
2. Content sanitization: strip HTML tags.
3. `db.chatMessage.create(...)` — persist message.
4. `db.joinRequest.update({ lastMessageAt: new Date() })`.
5. If `messageType` is `ACCEPT_OFFER` or `REJECT_OFFER`: call `request.actions.ts` to update `JoinRequest.status`.
6. Emit `chat:message` to `chat:${joinRequestId}` room (all participants including sender).
7. Emit `chat:error` `RATE_LIMIT` if rate exceeded.

---

### `chat:typing`

Broadcast typing state. Throttled to once per 2 s by client.

```typescript
interface TypingPayload {
  joinRequestId: string;
  isTyping: boolean;
}

z.object({
  joinRequestId: z.string().cuid(),
  isTyping: z.boolean(),
});
```

**Side effects**:

1. Emit `chat:typing-indicator` to room **excluding sender** (`socket.to(...)`).
2. If `isTyping: true`: set/reset 5 s server-side auto-clear timer.
3. If `isTyping: false`: clear timer.

---

### `chat:mark-read`

Mark one or more messages as read.

```typescript
interface MarkReadPayload {
  joinRequestId: string;
  messageIds: string[]; // max 50 IDs per call
}

z.object({
  joinRequestId: z.string().cuid(),
  messageIds: z.array(z.string().cuid()).max(50),
});
```

**Side effects**:

1. `db.chatMessage.updateMany({ where: { id: { in: messageIds }, recipientId: socket.data.userId } })` — only updates messages the caller received.
2. Emit `chat:read-receipt` to message sender (via `user:{senderId}` room).

---

## Server → Client Events

### `chat:message`

Delivered to all participants in the room including the sender.

```typescript
interface ChatMessageEvent {
  id: string;
  joinRequestId: string;
  senderId: string;
  senderName: string;
  senderImage: string | null;
  recipientId: string;
  content: string;
  messageType: MessageType;
  metadata?: { offerAmount?: number };
  isRead: boolean;
  createdAt: string; // ISO 8601
}
```

---

### `chat:history`

Emitted directly to the requesting client after `chat:join-room`.

```typescript
interface ChatHistoryEvent {
  joinRequestId: string;
  messages: ChatMessageEvent[];
  pagination: {
    total: number;
    page: number; // Always 1 on initial load
    pageSize: number; // 50
    hasMore: boolean;
  };
}
```

---

### `chat:typing-indicator`

Emitted to all room participants **except the sender**.

```typescript
interface TypingIndicatorEvent {
  joinRequestId: string;
  userId: string;
  userName: string;
  isTyping: boolean;
}
```

---

### `chat:read-receipt`

Emitted to the message sender only (via `user:{senderId}` room).

```typescript
interface ReadReceiptEvent {
  joinRequestId: string;
  messageIds: string[];
  readAt: string; // ISO 8601
}
```

---

### `chat:presence`

Emitted to room when a participant joins or leaves.

```typescript
interface PresenceEvent {
  joinRequestId: string;
  userId: string;
  isOnline: boolean;
}
```

---

### `chat:error`

Emitted directly to the requesting client on any error.

```typescript
interface ChatErrorEvent {
  code: "UNAUTHORIZED" | "VALIDATION_ERROR" | "RATE_LIMIT" | "SERVER_ERROR";
  message: string;
  details?: unknown;
}
```

---

## Error Codes

| Code               | HTTP Equivalent | Cause                                          |
| ------------------ | --------------- | ---------------------------------------------- |
| `UNAUTHORIZED`     | 403             | User is not a participant in this join request |
| `VALIDATION_ERROR` | 400             | Zod parse failed on payload                    |
| `RATE_LIMIT`       | 429             | > 10 messages per minute                       |
| `SERVER_ERROR`     | 500             | Unexpected Prisma or server error              |

---

## Rate Limits

| Event               | Limit                 | Window                                 |
| ------------------- | --------------------- | -------------------------------------- |
| `chat:send-message` | 10                    | 60 s per user                          |
| `chat:typing`       | Throttled client-side | 2 s (client) + 5 s auto-clear (server) |
| `chat:mark-read`    | 50 IDs                | Per call                               |
