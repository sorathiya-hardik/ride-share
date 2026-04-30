# Data Model: Realtime Chat Feature

**Feature ID**: 002  
**Date**: 2026-04-24  
**Phase**: 1 — Design

---

## 1. New Entity: ChatMessage

### Prisma Schema

```prisma
model ChatMessage {
  id            String      @id @default(cuid())

  joinRequestId String
  joinRequest   JoinRequest @relation(fields: [joinRequestId], references: [id], onDelete: Cascade)

  senderId      String
  sender        User        @relation("SentMessages", fields: [senderId], references: [id])

  recipientId   String
  recipient     User        @relation("ReceivedMessages", fields: [recipientId], references: [id])

  content       String      @db.Text
  messageType   MessageType @default(TEXT)

  metadata      Json?       // e.g. { "offerAmount": 95 } for COUNTER_OFFER messages

  isRead        Boolean     @default(false)
  readAt        DateTime?

  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt

  @@index([joinRequestId, createdAt])
  @@index([senderId])
  @@index([recipientId, isRead])
}

enum MessageType {
  TEXT
  SYSTEM
  COUNTER_OFFER
  ACCEPT_OFFER
  REJECT_OFFER
}
```

### Fields

| Field           | Type               | Required | Description                                             |
| --------------- | ------------------ | -------- | ------------------------------------------------------- |
| `id`            | `String` (cuid)    | ✅       | Primary key                                             |
| `joinRequestId` | `String`           | ✅       | FK to `JoinRequest`; cascades on delete                 |
| `senderId`      | `String`           | ✅       | FK to `User` (message author)                           |
| `recipientId`   | `String`           | ✅       | FK to `User` (message recipient)                        |
| `content`       | `String` (Text)    | ✅       | Message body; max 1 000 chars (Zod enforced)            |
| `messageType`   | `MessageType` enum | ✅       | Defaults to `TEXT`                                      |
| `metadata`      | `Json?`            | ❌       | Structured data for offer-type messages (`offerAmount`) |
| `isRead`        | `Boolean`          | ✅       | Defaults `false`; set when recipient views message      |
| `readAt`        | `DateTime?`        | ❌       | Timestamp of read event                                 |
| `createdAt`     | `DateTime`         | ✅       | Auto-set on insert                                      |
| `updatedAt`     | `DateTime`         | ✅       | Auto-updated                                            |

### Indexes

| Index     | Columns                      | Purpose                             |
| --------- | ---------------------------- | ----------------------------------- |
| Primary   | `id`                         | Unique lookup                       |
| Composite | `(joinRequestId, createdAt)` | Paginated history query (most used) |
| Single    | `senderId`                   | Messages by sender                  |
| Composite | `(recipientId, isRead)`      | Unread count for a user             |

---

## 2. Updated Entity: JoinRequest

### New Fields Added

```prisma
model JoinRequest {
  // ... existing fields unchanged ...

  lastMessageAt DateTime?     // Updated on every new message; used for sorting conversations
  chatMessages  ChatMessage[] // Relation to chat history

  // ... rest of existing fields ...
}
```

| Field           | Type            | Description                                              |
| --------------- | --------------- | -------------------------------------------------------- |
| `lastMessageAt` | `DateTime?`     | Null until first message; updated on `chat:send-message` |
| `chatMessages`  | `ChatMessage[]` | One-to-many back-relation                                |

---

## 3. Updated Entity: User

### New Relations Added

```prisma
model User {
  // ... existing fields unchanged ...

  sentMessages     ChatMessage[] @relation("SentMessages")
  receivedMessages ChatMessage[] @relation("ReceivedMessages")

  // ... rest of existing fields ...
}
```

These are back-relations required by Prisma to satisfy the named relations on `ChatMessage`.

---

## 4. Entity Relationships

```
User (1) ──────────────────── (N) ChatMessage  [via "SentMessages"]
User (1) ──────────────────── (N) ChatMessage  [via "ReceivedMessages"]
JoinRequest (1) ──────────── (N) ChatMessage  [cascade delete]
```

**Cascade behaviour**: When a `JoinRequest` is deleted, all associated `ChatMessage` records are deleted (`onDelete: Cascade`). This is appropriate because chat history has no value outside the context of the request.

---

## 5. MessageType Enum Values

| Value           | Bubble Style            | Triggered By                                               |
| --------------- | ----------------------- | ---------------------------------------------------------- |
| `TEXT`          | Standard bubble         | User types and sends message                               |
| `SYSTEM`        | Centered, muted, italic | Server action (e.g., "Ride accepted", "Request withdrawn") |
| `COUNTER_OFFER` | Bubble with offer card  | User submits counter-offer via chat                        |
| `ACCEPT_OFFER`  | Green accent bubble     | User accepts offered/counter price                         |
| `REJECT_OFFER`  | Red accent bubble       | User rejects offered/counter price                         |

---

## 6. State Transitions

```
JoinRequest.status transitions triggered by chat actions:

PENDING ──[COUNTER_OFFER]──→ NEGOTIATING  (if status was PENDING)
NEGOTIATING ──[ACCEPT_OFFER]──→ ACCEPTED
NEGOTIATING ──[REJECT_OFFER]──→ REJECTED
```

Note: The `JoinRequest.status` field update is handled in `request.actions.ts` (existing); the chat handler emits a `SYSTEM` message after the status change to record it in the conversation history.

---

## 7. Migration Plan

```bash
# Run from repo root
npx prisma migrate dev --name add-chat-messages

# Verify
npx prisma validate
npx prisma studio  # Inspect ChatMessage table
```

**Migration is additive** — no existing columns are removed or altered. Safe to run against production data.

### Generated SQL (approx.)

```sql
-- CreateEnum
CREATE TYPE "MessageType" AS ENUM ('TEXT', 'SYSTEM', 'COUNTER_OFFER', 'ACCEPT_OFFER', 'REJECT_OFFER');

-- CreateTable
CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL,
    "joinRequestId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "recipientId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "messageType" "MessageType" NOT NULL DEFAULT 'TEXT',
    "metadata" JSONB,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ChatMessage_pkey" PRIMARY KEY ("id")
);

-- AlterTable JoinRequest
ALTER TABLE "JoinRequest" ADD COLUMN "lastMessageAt" TIMESTAMP(3);

-- AddForeignKey (x3)
ALTER TABLE "ChatMessage" ADD CONSTRAINT "ChatMessage_joinRequestId_fkey"
    FOREIGN KEY ("joinRequestId") REFERENCES "JoinRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- ... sender + recipient FKs ...

-- CreateIndex
CREATE INDEX "ChatMessage_joinRequestId_createdAt_idx" ON "ChatMessage"("joinRequestId", "createdAt");
CREATE INDEX "ChatMessage_senderId_idx" ON "ChatMessage"("senderId");
CREATE INDEX "ChatMessage_recipientId_isRead_idx" ON "ChatMessage"("recipientId", "isRead");
```

---

## 8. TypeScript Domain Types

Add to `types/domain.ts`:

```typescript
export type MessageType = "TEXT" | "SYSTEM" | "COUNTER_OFFER" | "ACCEPT_OFFER" | "REJECT_OFFER";

export interface ChatMessage {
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
  readAt: string | null;
  createdAt: string; // ISO timestamp
}

export interface ChatHistory {
  messages: ChatMessage[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    hasMore: boolean;
  };
}
```
