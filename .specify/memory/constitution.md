# Ride Share App Constitution

## Core Principles

### I. Documentation Before Code (NON-NEGOTIABLE)

Next.js 16 has breaking changes from prior versions. For ANY code involving routing, data fetching, async operations, or Component patterns: (1) Read official docs in `node_modules/next/dist/docs/`; (2) Check deprecation notices; (3) Verify against App Router conventions; (4) Document rationale in PR. No exceptions for "familiar patterns" — verify first, code second.

### II. Server Components by Default

Every component in `app/` is a Server Component unless explicitly marked `"use client"`. Required for Server Components: async operations, database queries, secrets. Constraints: No hooks, no event handlers, no browser APIs. Only mark Client Components when interactivity required (`"use client"` directive). Measured by: Server-Client boundary clarity, fetch waterfall elimination, bundle size reduction.

### III. Prisma Data Access Layer (Mandatory)

All database operations flow through Prisma. Zero raw SQL in components/routes. Prisma Client usage: (1) Generated in `prisma/schema.prisma`; (2) Tested migrations before production; (3) Query optimization for N+1 prevention; (4) Type safety verified via TypeScript strict mode. Migration workflow: `prisma migrate dev` → test → commit → production `prisma migrate deploy`.

### IV. shadcn UI Component Contracts (NON-NEGOTIABLE)

Every UI component from shadcn uses Radix primitives + Tailwind CSS. Requirements: (1) Props typed via exported interfaces; (2) Accessibility standards (ARIA, keyboard nav); (3) State management isolated to Client Components; (4) Composition over configuration; (5) Theme variables via CSS variables only. Custom components extending shadcn must maintain accessibility parity.

### V. Type Safety Absolute

TypeScript `strict: true` enforced. All: (1) Function parameters typed; (2) API responses validated (consider Zod for runtime validation); (3) Prisma types auto-generated, no `any`; (4) Component props exhaustively typed; (5) Environment variables declared in `zod` or typed constants. Type errors block deployment — no `// @ts-ignore`.

### VI. Zustand State Management (Client-Only, NON-NEGOTIABLE)

Zustand is the ONLY client state management library. Usage constraints: (1) Marked `"use client"` — state is client-side only; (2) Server state via Prisma/API routes, NEVER duplicated in Zustand; (3) Stores named `useXxxStore` in `stores/` folder, one store per domain; (4) Type safety: Full TypeScript types for state, actions, selectors; (5) Selectors required to prevent unnecessary re-renders (use memoization); (6) Immutable updates only; (7) Devtools enabled in development (`import { create } from 'zustand'; import { devtools } from 'zustand/middleware'`); (8) Persist middleware only for non-critical UI state (preferences, UI layout); (9) No subscription to entire store in components — use selectors; (10) Single Zustand store orchestration: Auth store separate from UI store, separate from feature stores.

## Stack Requirements & Architecture

### Technology Stack Locked

- **Framework**: Next.js 16.2.1+ (App Router, Server Components, Streaming)
- **UI Framework**: shadcn UI + Radix UI + Tailwind CSS 4
- **Database ORM**: Prisma (with auto-migrations)
- **State Management**: Zustand (client-side only, with devtools middleware)
- **Language**: TypeScript 5+ with `strict: true`
- **Testing**: Vitest (units), Playwright (E2E)
- **Styling**: Tailwind CSS v4 with CSS variables for theming

### File Structure Conventions

```
app/
  ├── (routes)/          # Grouped routes (auth, dashboard, etc.)
  ├── api/               # API routes
  ├── components/        # Shared Client & Server Components
  └── layout.tsx         # Root layout (Server Component)
components/
  ├── ui/                # shadcn UI components (generated)
  ├── forms/             # Form components with Client Components
  └── shared/            # Shared utilities/constants
lib/
  ├── db.ts              # Prisma Client singleton
  ├── auth.ts            # Auth utilities
  └── validators.ts      # Zod schemas + runtime validation
stores/
  ├── useAuthStore.ts    # Auth state (Zustand + devtools)
  ├── useUIStore.ts      # UI state (preferences, modals, etc.)
  └── useFeatureStore.ts # Feature-specific state (marked "use client")
prisma/
  ├── schema.prisma      # Data model
  └── migrations/        # Version-controlled migrations
tests/
  ├── unit/              # Component & utility tests
  └── e2e/               # User flow tests (Playwright)

## Development Workflow & Quality Gates

### Code Review Checklist (Before Merge)
- [ ] **Next.js Compliance**: All data fetching via Server Components or Route Handlers; no legacy API usage; docs cross-referenced
- [ ] **Prisma Model**: Schema changes include migrations; migration tested locally and documented
- [ ] **Type Safety**: `tsc --noEmit` passes; zero `any` types; shadcn imports correctly typed
- [ ] **shadcn UI**: New UI components use Radix primitives; accessibility maintained (keyboard nav, ARIA)
- [ ] **Zustand State**: Client components marked `"use client"`; stores use selectors; devtools enabled; server data not duplicated; immutable updates enforced
- [ ] **Performance**: No N+1 queries (Prisma relation loading optimized); bundle size checked; Zustand selectors prevent re-renders
- [ ] **Security**: Secrets not in code; CORS/CSP headers set; SQL injection prevented (Prisma parameterization verified); sensitive data not in client stores
- [ ] **Tests**: New routes tested (E2E); component tests for Client Components with store mocking; Prisma queries mocked or DB tested

### Breaking Change Protocol
Any change to (1) Prisma schema, (2) API contract, (3) Component props, (4) Environment variables must:
- Include migration guide in PR description
- Bump version per Semantic Versioning
- Document in CHANGELOG.md
- Coordinate with team before merging

## Governance

**Constitution Authority**: Constitution supersedes all other practices and conventions. Every PR/commit must verify compliance against these principles. Complexity violations require explicit justification and team approval.

**Amendments**: Constitution changes require:
1. Team discussion + documented rationale
2. Update this file + CHANGELOG entry
3. Migration plan if existing code affected
4. Re-training needed: false (principles persist)

**Enforcement**:
- Linting checklist in PR template (CLAUDE.md)
- Code review must verify Principle compliance
- TypeScript strict mode + ESLint automated checks
- Deploy blocked on principle violations (type errors, migrations not run, etc.)

---

**Version**: 1.0.0 | **Ratified**: 2026-03-27 | **Next.js Version**: 16.2.1
```
