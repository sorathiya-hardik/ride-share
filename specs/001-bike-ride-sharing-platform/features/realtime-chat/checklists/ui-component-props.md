# Checklist: Component Props & UI Requirements

**Feature**: Realtime Chat for Ride Negotiation (Feature 002)  
**Focus**: Component Props, UI Design, and Feature 002 + RideRequestsClient Integration  
**Created**: 2026-04-24  
**Depth**: Standard (PR Review Gate)

---

## Category: ChatPanel Component Props Completeness

- [ ] CHK001 - Are all required props for `ChatPanel` explicitly defined with TypeScript interfaces? [Completeness, Spec §ChatPanelProps]
- [ ] CHK002 - Is the `counterPrice` prop type (number | null) unambiguous about what null means vs when a value exists? [Clarity, Spec §ChatPanelProps]
- [ ] CHK003 - Are `onOfferAccepted` and `onOfferRejected` callback signatures fully specified with parameter types? [Completeness, Spec §ChatPanelProps]
- [ ] CHK004 - Is the `initialMessages` prop documented with when/why it should be pre-fetched vs empty? [Clarity, Gap]
- [ ] CHK005 - Are prop requirements for participant identification (`currentUserId`, `otherUserId`, `otherUserName`) sufficient to distinguish roles? [Clarity, Spec §ChatPanelProps]

## Category: ChatMessageBubble Component Props Completeness

- [ ] CHK006 - Are all props for `ChatMessageBubble` documented with their individual responsibilities? [Completeness, Spec §ChatMessageBubbleProps]
- [ ] CHK007 - Is the intent of `showMetadata` vs `showDaySeparator` clear (i.e., when each is true/false in parent)? [Clarity, Gap]
- [ ] CHK008 - Is `isOwnMessage` behavior fully specified for styling implications (left/right alignment, color, border)? [Completeness, Spec §3.2.3]

## Category: Design Token & Styling Clarity

- [ ] CHK009 - Are all Tailwind/CSS color values mapped to named design tokens (primary, card, border, muted)? [Completeness, Spec §3.2.1-3.2.8]
- [ ] CHK010 - Is the message bubble styling (border-radius, padding, font-size) defined consistently for both sender and recipient? [Consistency, Spec §3.2.3]
- [ ] CHK011 - Are input field styling requirements (height, background, border focus state) measurable with specific px/color values? [Clarity, Spec §3.2.7]
- [ ] CHK012 - Is the online status indicator appearance fully specified (dot size 8px, border 2px white, green #10B981 vs grey #9CA3AF)? [Completeness, Spec §3.2.6]

## Category: useChat Hook Props & Return Completeness

- [ ] CHK013 - Are all `UseChatProps` documented with their purpose (joinRequestId, currentUserId, enabled, initialMessages)? [Completeness, Spec §component-props.md]
- [ ] CHK014 - Is the `UseChatReturn` interface complete with return types for all actions (sendMessage, markAsRead, loadMoreMessages)? [Completeness, Spec §component-props.md]
- [ ] CHK015 - Is the `enabled` prop behavior clear for when socket connection is disabled/paused? [Clarity, Gap]

## Category: useChatStore State Completeness

- [ ] CHK016 - Are the `unreadCounts` structure (Record<string, number> keyed by joinRequestId) and `activeRoomId` semantics fully documented? [Completeness, Spec §component-props.md]
- [ ] CHK017 - Are all store actions (`incrementUnread`, `clearUnread`, `setActiveRoom`) specified with parameter types and side effects? [Completeness, Spec §component-props.md]

## Category: Integration with RideRequestsClient

- [ ] CHK018 - Are `ChatPanel` props that must be passed from `RideRequestsClient` (joinRequestId, currentUserId, otherUserId, prices) fully specified? [Completeness, Gap]
- [ ] CHK019 - Is the placement/layout of `ChatPanel` relative to request details (right side, width, responsive behavior) specified? [Gap]
- [ ] CHK020 - Are the unread badge requirements (positioning, visibility, count display) clearly defined for request cards? [Completeness, Spec §T027]

## Category: Message Type & Metadata Requirements

- [ ] CHK021 - Are all message types (`TEXT`, `SYSTEM`, `COUNTER_OFFER`, `ACCEPT_OFFER`, `REJECT_OFFER`) and their unique styling/layout requirements documented? [Completeness, Spec §3.2.3, contracts]
- [ ] CHK022 - Is the metadata display format (e.g., "{name} · {time}") precisely specified for every message type? [Clarity, Spec §3.2.4]

---

## Summary

**Total Items**: 22  
**Focus**: Component Props & UI design specifications  
**Scope**: Feature 002 chat components + RideRequestsClient integration  
**Gaps Identified**: Initial message pre-fetch logic, `enabled` prop behavior, ChatPanel placement/responsiveness, unread badge positioning

---

## Next Steps

- Address identified [Gap] items by clarifying requirements in `spec.md` or `contracts/component-props.md`
- Mark [Consistency] and [Clarity] items resolved once design tokens and styling are finalized
- Defer [Gap] items related to responsive behavior and mobile to v2 if out of scope
