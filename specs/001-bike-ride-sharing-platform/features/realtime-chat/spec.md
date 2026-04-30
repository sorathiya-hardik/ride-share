# Feature Specification: Realtime Chat for Ride Requests

**Feature ID**: 002  
**Feature Name**: Realtime Chat for Negotiation  
**Status**: Draft  
**Created**: 2026-03-31  
**Dependencies**: Feature 001 (Bike Ride Sharing Platform), Socket.IO Server

---

## 1. Overview

### 1.1 Purpose

Enable realtime bidirectional communication between ride creators and passengers during the negotiation process. This feature replaces the static negotiation interface with a live chat system where users can discuss price, pickup details, and other ride arrangements.

### 1.2 Goals

- **Real-time Communication**: Instant message delivery between rider and passenger
- **Seamless Integration**: Embed chat within existing "Manage Requests" page
- **Enhanced Negotiation**: Improve communication beyond simple counter-offers
- **Online Presence**: Show online/offline status of participants
- **Message History**: Persist and display conversation history
- **Typing Indicators**: Show when the other party is typing

### 1.3 Success Metrics

- Average response time < 2 seconds for message delivery
- 95% uptime for Socket.IO connection
- Reduced negotiation time by 30%
- Increased acceptance rate for requests with chat engagement

---

## 2. User Stories

### 2.1 Ride Creator (Host)

- As a ride creator, I want to chat with passengers in real-time so I can negotiate prices and answer questions instantly
- As a ride creator, I want to see which passengers are currently online so I know if they'll respond quickly
- As a ride creator, I want to see the full conversation history so I can reference previous discussions
- As a ride creator, I want to send counter-offers directly in the chat so passengers can accept/reject immediately

### 2.2 Passenger (Requester)

- As a passenger, I want to chat with the ride creator to negotiate prices and ask questions about the route
- As a passenger, I want to see typing indicators so I know the creator is responding
- As a passenger, I want to receive instant notifications when the creator sends a message
- As a passenger, I want to accept or reject counter-offers directly from the chat interface

---

## 3. UI/UX Design (Banani-Based)

### 3.1 Chat Panel Structure

Based on the Banani "Manage Requests" design retrieved, the chat panel consists of:

```
┌─────────────────────────────────────────┐
│ ╔═══════════════════════════════════╗   │
│ ║ Negotiation chat              [●] ║   │ <- Header with online status
│ ║ Conversation with hhh             ║   │
│ ╠═══════════════════════════════════╣   │
│ ║                                   ║   │
│ ║      [Today]                      ║   │ <- Day separator
│ ║                                   ║   │
│ ║  ┌──────────────────┐             ║   │
│ ║  │ Hi, can you do   │             ║   │ <- Passenger message (right, blue)
│ ║  │ this for ₹90?    │             ║   │
│ ║  └──────────────────┘             ║   │
│ ║  hhh · 2:54 pm                    ║   │
│ ║                                   ║   │
│ ║     ┌────────────────────────┐    ║   │
│ ║     │ I can offer it for ₹95.│    ║   │ <- Rider message (left, white)
│ ║     │ It includes pickup...  │    ║   │
│ ║     └────────────────────────┘    ║   │
│ ║         You · 2:56 pm             ║   │
│ ║                                   ║   │
│ ║  [typing...]                      ║   │ <- Typing indicator
│ ║                                   ║   │
│ ╠═══════════════════════════════════╣   │
│ ║ ┌────────┬────────┬──────────┐   ║   │ <- Summary grid
│ ║ │Original│Current │Your      │   ║   │
│ ║ │₹100    │₹90     │counter   │   ║   │
│ ║ │        │        │₹95       │   ║   │
│ ║ └────────┴────────┴──────────┘   ║   │
│ ╠═══════════════════════════════════╣   │
│ ║ [Type your message...]     [Send]║   │ <- Input field + send button
│ ║ [Send Offer] [Accept ₹90] [Reject]║  │ <- Action buttons
│ ╚═══════════════════════════════════╝   │
└─────────────────────────────────────────┘
```

### 3.2 Design Specifications

#### 3.2.1 Chat Thread Area

- **Background**: `#F9FAFB` (var(--background))
- **Padding**: `18px`
- **Gap between messages**: `12px`
- **Max message width**: `88%`
- **Auto-scroll**: Scroll to bottom on new message

#### 3.2.2 Day Separator

- **Style**: Centered, rounded pill
- **Background**: `#F3F4F6` (var(--muted))
- **Text color**: `#6B7280` (var(--muted-foreground))
- **Font size**: `11px`, weight `500`
- **Padding**: `6px 10px`
- **Border radius**: `var(--radius-xl)` (16px)

#### 3.2.3 Message Bubbles

**Passenger Messages (Right-aligned)**:

- **Background**: `#2563EB` (var(--primary))
- **Text color**: `#FFFFFF` (var(--primary-foreground))
- **Border radius**: `var(--radius-lg)` (12px)
- **Padding**: `12px 14px`
- **Font size**: `14px`, line-height `1.5`
- **Alignment**: `align-self: flex-end`

**Rider Messages (Left-aligned)**:

- **Background**: `#FFFFFF` (var(--card))
- **Text color**: `#111827` (var(--foreground))
- **Border**: `1px solid #E5E7EB` (var(--border))
- **Border radius**: `var(--radius-lg)` (12px)
- **Padding**: `12px 14px`
- **Font size**: `14px`, line-height `1.5`
- **Alignment**: `align-self: flex-start`

#### 3.2.4 Message Metadata

- **Font size**: `12px`
- **Color**: `#6B7280` (var(--muted-foreground))
- **Format**: `{name} · {time}` (e.g., "hhh · 2:54 pm")
- **Gap from bubble**: `6px`

#### 3.2.5 Typing Indicator

- **Color**: `#6B7280` (var(--muted-foreground))
- **Font size**: `13px`, italic
- **Format**: `"{name} is typing..."`
- **Animation**: Pulsing dots (optional)
- **Position**: Bottom of chat thread, temporary

#### 3.2.6 Online Status Indicator

- **Position**: Top-right of header
- **Online**: Green dot `#10B981`, 8px diameter
- **Offline**: Gray dot `#9CA3AF`, 8px diameter
- **With border**: `2px solid #FFFFFF`

#### 3.2.7 Message Input

- **Height**: `44px`
- **Background**: `#F3F4F6` (var(--input))
- **Border**: `1px solid #E5E7EB` (var(--border))
- **Border radius**: `var(--radius-md)` (8px)
- **Padding**: `0 14px`
- **Font size**: `14px`
- **Placeholder**: "Type your message..."
- **Focus state**: Border color `#2563EB` (var(--primary))

#### 3.2.8 Send Button

- **Style**: Primary button
- **Background**: `#2563EB` (var(--primary))
- **Text**: "Send" or send icon
- **Padding**: `10px 20px`
- **Disabled state**: 50% opacity when input is empty

---

## 4. Data Model

### 4.1 New Entity: ChatMessage

```prisma
model ChatMessage {
  id            String   @id @default(cuid())
  joinRequestId String
  joinRequest   JoinRequest @relation(fields: [joinRequestId], references: [id], onDelete: Cascade)

  senderId      String
  sender        User     @relation(fields: [senderId], references: [id])

  recipientId   String
  recipient     User     @relation("ReceivedMessages", fields: [recipientId], references: [id])

  content       String   @db.Text
  messageType   MessageType @default(TEXT)

  isRead        Boolean  @default(false)
  readAt        DateTime?

  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@index([joinRequestId, createdAt])
  @@index([senderId])
  @@index([recipientId])
}

enum MessageType {
  TEXT
  SYSTEM
  COUNTER_OFFER
  ACCEPT_OFFER
  REJECT_OFFER
}
```

### 4.2 Updated JoinRequest Model

```prisma
model JoinRequest {
  // ... existing fields ...

  chatMessages  ChatMessage[]
  lastMessageAt DateTime?       // For sorting conversations

  // ... rest of fields ...
}
```

### 4.3 Entity Relationships

- **JoinRequest** → **ChatMessage**: One-to-Many (one request has many messages)
- **User (Sender)** → **ChatMessage**: One-to-Many
- **User (Recipient)** → **ChatMessage**: One-to-Many (via "ReceivedMessages" relation)

---

## 5. Socket.IO Architecture

### 5.1 Connection Flow

```
Client (Browser)
    ↓
Socket.IO Client Library
    ↓
WebSocket/Long Polling
    ↓
Socket.IO Server (server.ts)
    ↓
Event Handlers
    ↓
Database (Prisma)
```

### 5.2 Socket Events Definition

#### 5.2.1 Client → Server Events

**1. `chat:join-room`**

```typescript
interface JoinChatRoomPayload {
  joinRequestId: string;
  userId: string;
}

// Event: 'chat:join-room'
// Purpose: Subscribe to chat updates for a specific join request
// Triggers: User opens chat panel, selects a request
// Room naming: `chat:${joinRequestId}`
```

**2. `chat:leave-room`**

```typescript
interface LeaveChatRoomPayload {
  joinRequestId: string;
}

// Event: 'chat:leave-room'
// Purpose: Unsubscribe from chat updates
// Triggers: User closes chat, switches requests, leaves page
```

**3. `chat:send-message`**

```typescript
interface SendMessagePayload {
  joinRequestId: string;
  senderId: string;
  recipientId: string;
  content: string;
  messageType: "TEXT" | "SYSTEM" | "COUNTER_OFFER" | "ACCEPT_OFFER" | "REJECT_OFFER";
  metadata?: {
    offerAmount?: number;
  };
}

// Event: 'chat:send-message'
// Purpose: Send a new message
// Triggers: User clicks Send, sends counter-offer, accepts/rejects
// Server actions:
//   1. Validate sender is participant
//   2. Save to database
//   3. Emit to room
//   4. Update lastMessageAt on JoinRequest
```

**4. `chat:typing`**

```typescript
interface TypingPayload {
  joinRequestId: string;
  userId: string;
  isTyping: boolean;
}

// Event: 'chat:typing'
// Purpose: Broadcast typing status
// Triggers: User starts/stops typing in input field
// Throttle: Max once per 2 seconds
// Timeout: Auto-clear after 5 seconds
```

**5. `chat:mark-read`**

```typescript
interface MarkReadPayload {
  joinRequestId: string;
  userId: string;
  messageIds: string[];
}

// Event: 'chat:mark-read'
// Purpose: Mark messages as read
// Triggers: User views chat panel, scrolls to message
// Server actions:
//   1. Update isRead and readAt fields
//   2. Emit read receipt to sender
```

#### 5.2.2 Server → Client Events

**1. `chat:message`**

```typescript
interface ChatMessageEvent {
  id: string;
  joinRequestId: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  content: string;
  messageType: MessageType;
  metadata?: {
    offerAmount?: number;
  };
  isRead: boolean;
  createdAt: string; // ISO timestamp
}

// Event: 'chat:message'
// Purpose: Deliver new message to room participants
// Triggers: Server receives 'chat:send-message'
// Room: `chat:${joinRequestId}`
```

**2. `chat:typing-indicator`**

```typescript
interface TypingIndicatorEvent {
  joinRequestId: string;
  userId: string;
  userName: string;
  isTyping: boolean;
}

// Event: 'chat:typing-indicator'
// Purpose: Show/hide typing indicator
// Triggers: Server receives 'chat:typing'
// Room: `chat:${joinRequestId}`
// Note: Do NOT emit back to sender
```

**3. `chat:read-receipt`**

```typescript
interface ReadReceiptEvent {
  joinRequestId: string;
  userId: string;
  messageIds: string[];
  readAt: string; // ISO timestamp
}

// Event: 'chat:read-receipt'
// Purpose: Notify sender that messages were read
// Triggers: Server receives 'chat:mark-read'
// Room: Sent only to message sender
```

**4. `chat:history`**

```typescript
interface ChatHistoryEvent {
  joinRequestId: string;
  messages: ChatMessageEvent[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    hasMore: boolean;
  };
}

// Event: 'chat:history'
// Purpose: Load message history when joining room
// Triggers: Server receives 'chat:join-room'
// Direct: Sent only to requesting client
```

**5. `chat:error`**

```typescript
interface ChatErrorEvent {
  code: string;
  message: string;
  details?: any;
}

// Event: 'chat:error'
// Purpose: Handle errors (unauthorized, validation, etc.)
// Triggers: Any error during chat operations
// Codes:
//   - UNAUTHORIZED: Not a participant in this request
//   - VALIDATION_ERROR: Invalid message content
//   - RATE_LIMIT: Too many messages
//   - SERVER_ERROR: Internal server error
```

### 5.3 Room Management

**Room Naming Convention**:

```typescript
const CHAT_ROOM = `chat:${joinRequestId}`;
const USER_ROOM = `user:${userId}`;
```

**Participant Validation**:

```typescript
// Only ride creator and request passenger can join chat
function canJoinChatRoom(userId: string, joinRequest: JoinRequest): boolean {
  return userId === joinRequest.ride.creatorId || userId === joinRequest.passengerId;
}
```

**Auto-cleanup**:

- Remove user from all rooms on disconnect
- Clear typing indicators on disconnect
- Emit "user offline" status to relevant rooms

---

## 6. Technical Implementation

### 6.1 Frontend Components

#### 6.1.1 `ChatPanel.tsx` (New Component)

```typescript
interface ChatPanelProps {
  joinRequestId: string;
  currentUserId: string;
  otherUserId: string;
  otherUserName: string;
  ridePrice: number;
  offeredPrice: number;
  counterPrice: number | null;
}

// Features:
// - Socket.IO connection management
// - Message list with auto-scroll
// - Input field with character limit
// - Typing indicator display
// - Send message handler
// - Load message history
// - Mark messages as read on view
// - Display online/offline status
```

#### 6.1.2 `ChatMessage.tsx` (New Component)

```typescript
interface ChatMessageProps {
  message: ChatMessageEvent;
  isOwnMessage: boolean;
  showTimestamp: boolean;
}

// Renders:
// - Message bubble (left/right aligned)
// - Sender name + timestamp
// - Read receipt indicator (for own messages)
// - Special rendering for COUNTER_OFFER, ACCEPT, REJECT types
```

#### 6.1.3 `TypingIndicator.tsx` (New Component)

```typescript
interface TypingIndicatorProps {
  userName: string;
  isVisible: boolean;
}

// Renders:
// - Animated "... is typing" message
// - Fades in/out smoothly
```

#### 6.1.4 Updated `RideRequestsClient.tsx`

```typescript
// Add ChatPanel to negotiation panel when request is selected
// Replace static placeholder with live chat
// Handle online/offline status for each request
// Show unread message count on request cards
```

### 6.2 Backend Implementation

#### 6.2.1 `lib/socket/chatHandler.ts` (New File)

```typescript
import { Server, Socket } from "socket.io";
import { db } from "@/lib/db";

export function registerChatHandlers(io: Server, socket: Socket) {
  socket.on("chat:join-room", async (payload) => {
    // Validate user is participant
    // Join room
    // Load and emit message history
    // Emit online status to room
  });

  socket.on("chat:send-message", async (payload) => {
    // Validate and sanitize content
    // Save message to database
    // Emit to room participants
    // Update lastMessageAt on JoinRequest
    // Send push notification if recipient offline
  });

  socket.on("chat:typing", async (payload) => {
    // Throttle event
    // Emit to room (except sender)
    // Auto-clear after timeout
  });

  socket.on("chat:mark-read", async (payload) => {
    // Update messages in database
    // Emit read receipt to sender
  });

  socket.on("chat:leave-room", async (payload) => {
    // Leave room
    // Clear typing indicator
    // Emit offline status if no other connections
  });
}
```

#### 6.2.2 `lib/actions/chat.actions.ts` (New File - Server Actions)

```typescript
"use server";

export async function getChatMessages(joinRequestId: string, page: number = 1) {
  // Verify user is participant
  // Fetch messages with pagination
  // Return formatted messages
}

export async function sendSystemMessage(joinRequestId: string, content: string) {
  // Create system message (e.g., "Counter-offer sent")
  // Emit via Socket.IO
}

export async function getUnreadCount(userId: string) {
  // Count unread messages for user across all requests
}
```

#### 6.2.3 Updated `server.ts`

```typescript
import { registerChatHandlers } from "@/lib/socket/chatHandler";

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  // Existing handlers...
  registerChatHandlers(io, socket);

  socket.on("disconnect", () => {
    // Cleanup: leave all rooms, clear typing, emit offline
  });
});
```

### 6.3 Hook: `useChat` (New Custom Hook)

```typescript
import { useEffect, useState, useRef } from "react";
import { useSocket } from "@/hooks/useSocket";

interface UseChatProps {
  joinRequestId: string;
  currentUserId: string;
  enabled: boolean;
}

export function useChat({ joinRequestId, currentUserId, enabled }: UseChatProps) {
  const socket = useSocket();
  const [messages, setMessages] = useState<ChatMessageEvent[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (!enabled || !socket) return;

    // Join room
    socket.emit("chat:join-room", { joinRequestId, userId: currentUserId });

    // Listen for new messages
    socket.on("chat:message", (message: ChatMessageEvent) => {
      setMessages((prev) => [...prev, message]);
      // Auto-scroll to bottom
      // Mark as read if visible
    });

    // Listen for history
    socket.on("chat:history", (history: ChatHistoryEvent) => {
      setMessages(history.messages);
    });

    // Listen for typing indicator
    socket.on("chat:typing-indicator", (data: TypingIndicatorEvent) => {
      if (data.userId !== currentUserId) {
        setIsTyping(data.isTyping);
        // Auto-clear after 5 seconds
      }
    });

    // Cleanup
    return () => {
      socket.emit("chat:leave-room", { joinRequestId });
      socket.off("chat:message");
      socket.off("chat:history");
      socket.off("chat:typing-indicator");
    };
  }, [socket, joinRequestId, currentUserId, enabled]);

  const sendMessage = (content: string, type: MessageType = "TEXT") => {
    if (!socket) return;
    socket.emit("chat:send-message", {
      joinRequestId,
      senderId: currentUserId,
      content,
      messageType: type,
    });
  };

  const sendTyping = (isTyping: boolean) => {
    if (!socket) return;
    socket.emit("chat:typing", { joinRequestId, userId: currentUserId, isTyping });
  };

  const markAsRead = (messageIds: string[]) => {
    if (!socket) return;
    socket.emit("chat:mark-read", { joinRequestId, userId: currentUserId, messageIds });
  };

  return {
    messages,
    isTyping,
    isOnline,
    sendMessage,
    sendTyping,
    markAsRead,
  };
}
```

---

## 7. Security & Validation

### 7.1 Authentication

- ✅ Verify Socket.IO connection has valid session
- ✅ Extract userId from session cookie
- ✅ Validate userId matches sender in all events
- ✅ Reject unauthenticated connections

### 7.2 Authorization

- ✅ Only ride creator and passenger can access chat
- ✅ Validate joinRequestId belongs to authenticated user
- ✅ Prevent users from joining chats they're not part of
- ✅ Block access after ride is completed/cancelled

### 7.3 Input Validation

- ✅ Sanitize message content (XSS prevention)
- ✅ Maximum message length: 1000 characters
- ✅ Rate limiting: 10 messages per minute per user
- ✅ Prevent empty messages
- ✅ Validate message type enum

### 7.4 Data Privacy

- ✅ Messages only visible to participants
- ✅ No message forwarding to unauthorized users
- ✅ Soft delete messages (keep for audit)
- ✅ GDPR compliance: Allow user data export/deletion

---

## 8. Performance Optimizations

### 8.1 Message Pagination

- Load last 50 messages initially
- Implement "Load More" for older messages
- Virtual scrolling for large conversations

### 8.2 Caching

- Cache message history in Redis (5-minute TTL)
- Cache online status (1-minute TTL)
- Invalidate on new message

### 8.3 Connection Management

- Auto-reconnect on network failure
- Queue messages during offline period
- Emit all queued messages on reconnect

### 8.4 MVP Scope Clarification

- Feature 002 MVP includes: database-backed chat history, real-time Socket.IO delivery, presence/typing indicators, and reconnect with room rejoin.
- Deferred to Version 2.0: Redis caching, offline message queue with guaranteed replay semantics, and push notifications for offline recipients.
- Until deferred items are implemented, any disconnected-user notification behavior should be best-effort and non-blocking.

### 8.5 Database Queries

```sql
-- Index for fast message retrieval
CREATE INDEX idx_chat_messages_request_created
ON ChatMessage(joinRequestId, createdAt DESC);

-- Index for unread count
CREATE INDEX idx_chat_messages_recipient_unread
ON ChatMessage(recipientId, isRead)
WHERE isRead = false;
```

---

## 9. Testing Strategy

### 9.1 Unit Tests

- ✅ Message validation functions
- ✅ Room name generation
- ✅ Authorization checks
- ✅ Message formatting

### 9.2 Integration Tests

- ✅ Socket.IO event flow (send → receive)
- ✅ Database persistence
- ✅ Real-time message delivery
- ✅ Typing indicator propagation
- ✅ Read receipts

### 9.3 E2E Tests (Playwright)

- ✅ User A sends message → User B receives
- ✅ Counter-offer flow with chat
- ✅ Accept/reject offers from chat
- ✅ Typing indicator displays correctly
- ✅ Offline/online status updates
- ✅ Unread count updates

### 9.4 Load Testing

- ✅ 100 concurrent Socket.IO connections
- ✅ 1000 messages per second throughput
- ✅ Memory leak detection
- ✅ Connection drop recovery

---

## 10. Rollout Plan

### Phase 1: Infrastructure (Week 1)

- ✅ Add ChatMessage model to Prisma schema
- ✅ Run database migration
- ✅ Implement Socket.IO chat handlers
- ✅ Create chat server actions
- ✅ Unit tests for backend logic

### Phase 2: Frontend Components (Week 2)

- ✅ Create ChatPanel component
- ✅ Create ChatMessage component
- ✅ Implement useChat hook
- ✅ Integrate into RideRequestsClient
- ✅ Add typing indicator and online status

### Phase 3: Testing & Polish (Week 3)

- ✅ Integration tests
- ✅ E2E tests with Playwright
- ✅ Fix bugs and edge cases
- ✅ Performance optimization
- ✅ Security audit

### Phase 4: Deployment (Week 4)

- ✅ Deploy to staging environment
- ✅ User acceptance testing
- ✅ Monitor Socket.IO metrics
- ✅ Gradual rollout (10% → 50% → 100%)
- ✅ Post-deployment monitoring

---

## 11. Future Enhancements

### Version 2.0

- 📸 **Image sharing**: Allow users to share ride location screenshots
- 📁 **File attachments**: Share PDF receipts, ID verification
- 🔊 **Voice messages**: Quick audio clips for complex explanations
- 🌐 **Translation**: Auto-translate messages for international users
- 🔔 **Push notifications**: Desktop/mobile notifications for new messages
- 📊 **Analytics**: Track negotiation success rates via chat

### Version 3.0

- 🤖 **AI Assistant**: Suggest counter-offers based on market rates
- 🎥 **Video call**: Quick face-to-face verification
- 📍 **Live location sharing**: Share real-time location during ride
- ⭐ **Quick replies**: Pre-defined response templates

---

## 12. Appendix

### 12.1 Message Type Examples

**TEXT**:

```json
{
  "content": "Can you pick me up at 9 AM?",
  "messageType": "TEXT"
}
```

**SYSTEM**:

```json
{
  "content": "Counter-offer sent: ₹95",
  "messageType": "SYSTEM"
}
```

**COUNTER_OFFER**:

```json
{
  "content": "I can offer ₹95 instead",
  "messageType": "COUNTER_OFFER",
  "metadata": { "offerAmount": 95 }
}
```

**ACCEPT_OFFER**:

```json
{
  "content": "Accepted offer of ₹90",
  "messageType": "ACCEPT_OFFER",
  "metadata": { "offerAmount": 90 }
}
```

**REJECT_OFFER**:

```json
{
  "content": "Rejected counter-offer",
  "messageType": "REJECT_OFFER"
}
```

### 12.2 Error Codes

| Code               | Description             | Action                         |
| ------------------ | ----------------------- | ------------------------------ |
| `UNAUTHORIZED`     | User not a participant  | Show error toast, close chat   |
| `VALIDATION_ERROR` | Invalid message content | Show validation message        |
| `RATE_LIMIT`       | Too many messages       | Disable send for 60 seconds    |
| `CONNECTION_ERROR` | Socket disconnected     | Show "Reconnecting..." banner  |
| `SERVER_ERROR`     | Internal error          | Retry with exponential backoff |

### 12.3 References

- Socket.IO Documentation: https://socket.io/docs/v4/
- Prisma Realtime: https://www.prisma.io/docs/guides/performance-and-optimization/query-optimization-performance
- Next.js + Socket.IO: https://socket.io/how-to/use-with-nextjs

---

**End of Specification**
