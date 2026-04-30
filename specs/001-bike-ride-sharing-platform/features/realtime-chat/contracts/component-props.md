# Component Props Contract: Realtime Chat

**Feature ID**: 002  
**Date**: 2026-04-24

All components use TypeScript strict mode. Props are defined as exported interfaces.

---

## `ChatPanel`

**Path**: `components/shared/ChatPanel.tsx`  
**Type**: Client Component (`"use client"`)  
**Description**: Main chat interface embedded in the negotiation panel. Manages Socket.IO connection lifecycle, renders message list, input, and action buttons.

```typescript
export interface ChatPanelProps {
  /** The join request this chat belongs to */
  joinRequestId: string;
  /** Authenticated user's ID (from session) */
  currentUserId: string;
  /** The other participant's user ID */
  otherUserId: string;
  /** The other participant's display name */
  otherUserName: string;
  /** Original ride price (for negotiation summary grid) */
  ridePrice: number;
  /** Price offered by passenger */
  offeredPrice: number;
  /** Counter-offer price from ride creator (null if no counter yet) */
  counterPrice: number | null;
  /** Initial message history loaded by Server Action (avoids skeleton flash) */
  initialMessages?: ChatMessage[];
  /** Callback when an offer is accepted — updates parent JoinRequest state */
  onOfferAccepted?: (finalPrice: number) => void;
  /** Callback when an offer is rejected */
  onOfferRejected?: () => void;
}
```

---

## `ChatMessageBubble`

**Path**: `components/shared/ChatMessageBubble.tsx`  
**Type**: Client Component (needs conditional rendering based on `isOwnMessage`)  
**Description**: Renders a single message bubble with correct alignment, styling, and special offer card layout.

```typescript
export interface ChatMessageBubbleProps {
  message: ChatMessage;
  /** True when message.senderId === currentUserId */
  isOwnMessage: boolean;
  /** Show sender name + timestamp metadata below bubble */
  showMetadata: boolean;
  /** Show day separator above this message */
  showDaySeparator: boolean;
}
```

---

## `TypingIndicator`

**Path**: `components/shared/TypingIndicator.tsx`  
**Type**: Client Component  
**Description**: Animated "is typing..." indicator displayed below the message thread.

```typescript
export interface TypingIndicatorProps {
  /** Name of the user who is typing */
  userName: string;
  /** Controls visibility; animates in/out with CSS transition */
  isVisible: boolean;
}
```

---

## `useChat` Hook

**Path**: `hooks/useChat.ts`  
**Type**: Client-side hook (used inside Client Components only)

```typescript
interface UseChatProps {
  joinRequestId: string;
  currentUserId: string;
  /** Set to false to disable socket connection (e.g., when panel is hidden) */
  enabled: boolean;
  /** Pre-loaded messages from Server Action — merged with socket updates */
  initialMessages?: ChatMessage[];
}

interface UseChatReturn {
  messages: ChatMessage[];
  isTyping: boolean; // True when the other participant is typing
  isOtherUserOnline: boolean; // Presence from chat:presence event
  isConnected: boolean; // Socket connection state
  sendMessage: (content: string, type?: MessageType, metadata?: { offerAmount?: number }) => void;
  sendTypingIndicator: (isTyping: boolean) => void;
  markAsRead: (messageIds: string[]) => void;
  loadMoreMessages: (page: number) => Promise<void>; // Calls getChatMessages Server Action
}
```

---

## `useChatStore` Zustand Store

**Path**: `stores/useChatStore.ts`  
**Type**: Client Store (`"use client"`)

```typescript
interface ChatState {
  /** Unread message count per joinRequestId */
  unreadCounts: Record<string, number>;
  /** Currently open chat panel joinRequestId (null if closed) */
  activeRoomId: string | null;
}

interface ChatActions {
  incrementUnread: (joinRequestId: string) => void;
  clearUnread: (joinRequestId: string) => void;
  setActiveRoom: (joinRequestId: string | null) => void;
}
```

---

## Server Actions (`lib/actions/chat.actions.ts`)

```typescript
// Fetch paginated message history
export async function getChatMessages(
  joinRequestId: string,
  page?: number,
): Promise<{ messages: ChatMessage[]; hasMore: boolean; total: number }>;

// Count unread messages for the current user
export async function getUnreadMessageCount(joinRequestId: string): Promise<number>;

// Insert a SYSTEM message (called after status transitions)
export async function sendSystemMessage(
  joinRequestId: string,
  content: string,
): Promise<ChatMessage>;
```

All Server Actions call `getServerSession` internally to verify the caller's identity. They throw `Error("UNAUTHORIZED")` if the session is missing or the user is not a participant.

---

## Design Token Reference

Tokens used by chat components (CSS variables defined in `app/globals.css`):

| Token                       | Value     | Usage                                      |
| --------------------------- | --------- | ------------------------------------------ |
| `var(--primary)`            | `#2563EB` | Own message bubble background, send button |
| `var(--primary-foreground)` | `#FFFFFF` | Own message text                           |
| `var(--card)`               | `#FFFFFF` | Other message bubble background            |
| `var(--foreground)`         | `#111827` | Other message text                         |
| `var(--muted)`              | `#F3F4F6` | Day separator background, input background |
| `var(--muted-foreground)`   | `#6B7280` | Metadata text, typing indicator            |
| `var(--border)`             | `#E5E7EB` | Other message bubble border, input border  |
| `var(--radius-lg)`          | `12px`    | Message bubble corners                     |
| `var(--radius-md)`          | `8px`     | Input field corners                        |
| `var(--radius-xl)`          | `16px`    | Day separator corners                      |
