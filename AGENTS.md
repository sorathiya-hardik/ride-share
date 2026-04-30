<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:agent-context -->

# Agent Context: Bike Ride-Sharing Platform

**Last Updated**: 2026-04-24  
**Feature Branch**: 001-bike-ride-sharing-platform

## Technology Stack

**Language**: TypeScript 5+ (strict mode)  
**Framework**: Next.js 16.2.1 (App Router)  
**Runtime**: Node.js 20+  
**Database**: PostgreSQL with Prisma ORM 7.6  
**UI Library**: React 19 + shadcn UI + Tailwind CSS v4  
**State Management**: Zustand 5.0 (client-only)  
**Authentication**: NextAuth 5.0 (beta)  
**Real-time**: Socket.IO 4.8  
**Validation**: Zod 4.3  
**Testing**: Vitest (unit), Playwright (E2E)

## Project Type

Full-stack web application — Next.js App Router with Server Components, Server Actions for mutations, responsive design (mobile-first).

## Recent Changes (Feature 001 Complete + Feature 002 Planned)

- ✅ Research phase: Banani theme customization, Next.js 16 async patterns, Socket.IO integration, form validation, QR payments, PDF invoices, empty states
- ✅ Data model: 7 Prisma models (User, Ride, JoinRequest, Booking, WalletTransaction, Notification)
- ✅ API contracts: Server Actions defined, WebSocket events specified
- ✅ Component props: TypeScript interfaces documented for all shared components
- ✅ Development setup: Quickstart guide with PostgreSQL, environment variables, Prisma migrations
- ✅ **Feature 002 (Realtime Chat)**: Planning complete — plan.md, research.md, data-model.md, contracts/, quickstart.md generated

## Implementation Status

**Current Phase**: Feature 002 planning complete (Phase 0-1), ready for implementation  
**Active Feature**: Realtime Chat for Ride Negotiation (Feature 002)  
**Next Steps**: Execute tasks in `specs/001-bike-ride-sharing-platform/features/realtime-chat/tasks.md`

## Critical Notes

- **Next.js 16**: All `params` and `searchParams` must be awaited (async Server Components)
- **Server Components by default**: Only mark `"use client"` when interactivity required
- **Zustand**: Client-only state, server data via Prisma/Server Actions
- **Banani Design**: White sidebar (#FFFFFF), light blue active states (#EFF6FF), custom CSS variables required
- **Constitution**: TypeScript strict mode enforced, Prisma-only data access, shadcn UI for all components
- **Feature 002 Chat**: Socket auth via NextAuth JWT in WS handshake; Zod validation on all payloads; rooms `chat:{joinRequestId}`; rate limit 10 msg/min

## Documentation

- **Specification**: `specs/001-bike-ride-sharing-platform/spec.md`
- **Implementation Plan**: `specs/001-bike-ride-sharing-platform/plan.md`
- **Research Findings**: `specs/001-bike-ride-sharing-platform/research.md`
- **Data Model**: `specs/001-bike-ride-sharing-platform/data-model.md`
- **API Contracts**: `specs/001-bike-ride-sharing-platform/contracts/api-routes.md`
- **WebSocket Events**: `specs/001-bike-ride-sharing-platform/contracts/websocket-events.md`
- **Component Props**: `specs/001-bike-ride-sharing-platform/contracts/component-props.md`
- **Quickstart**: `specs/001-bike-ride-sharing-platform/quickstart.md`
- **Feature 002 Plan**: `specs/001-bike-ride-sharing-platform/features/realtime-chat/plan.md`
- **Feature 002 Research**: `specs/001-bike-ride-sharing-platform/features/realtime-chat/research.md`
- **Feature 002 Data Model**: `specs/001-bike-ride-sharing-platform/features/realtime-chat/data-model.md`
- **Feature 002 Socket Events**: `specs/001-bike-ride-sharing-platform/features/realtime-chat/contracts/socket-events.md`
- **Feature 002 Component Props**: `specs/001-bike-ride-sharing-platform/features/realtime-chat/contracts/component-props.md`
- **Feature 002 Quickstart**: `specs/001-bike-ride-sharing-platform/features/realtime-chat/quickstart.md`
- **Constitution**: `.specify/memory/constitution.md`
<!-- END:agent-context -->
