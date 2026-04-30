---
description: "Use when writing TypeScript files, components, stores, actions, or utilities in this codebase. Covers shared type locations, formatting utilities, constants, naming conventions, Zustand store rules, component design, and architecture principles."
applyTo: "**/*.ts, **/*.tsx"
---

# Codebase Conventions

## Types — Use `types/domain.ts`

All shared domain interfaces live in `types/domain.ts`. Do **not** define types inside components or stores:

```ts
// ✅ Correct
import type { AuthUser, RideListItem, AppNotification } from "@/types/domain";

// ❌ Wrong — don't define domain types locally
interface AuthUser { ... } // inside a store or component file
```

Key exports: `AuthUser`, `RideStatus`, `RideListItem`, `RideFilters`, `RequestStatus`, `PaymentStatus`, `TransactionType`, `WalletTransaction`, `NotificationType`, `AppNotification`, `InsufficientFundsInfo`

## Formatting — Use `lib/format.ts`

Never use inline `toLocaleString`, `toFixed`, or manual date formatting:

```ts
// ✅ Correct
import { formatCurrency, formatDate, formatTime, formatDateTime, formatRelativeDate } from "@/lib/format";

// ❌ Wrong
amount.toFixed(2)
new Date(ts).toLocaleString("en-IN", { ... })
```

All format functions accept `string | Date`.

## Constants — Use `lib/constants.ts`

Use constants instead of magic strings:

```ts
import { ROUTES, WALLET, QR, STATUS_LABELS } from "@/lib/constants";

// ✅
href={ROUTES.wallet}
redirect(ROUTES.signIn)
const fee = amount * WALLET.PLATFORM_FEE_PERCENT;

// ❌
href="/wallet"
redirect("/sign-in")
```

## Zustand Stores

- Stores live in `stores/` and are named `useXxxStore.ts`
- Always marked `"use client"` at the top
- Import types from `types/domain.ts`, never self-define them
- Use selectors — never subscribe to the entire store
- Server data is never stored in Zustand

## Naming Conventions

| Thing          | Convention                               | Example                          |
| -------------- | ---------------------------------------- | -------------------------------- |
| Components     | PascalCase                               | `RideCard`, `EmptyState`         |
| Hooks          | camelCase with `use` prefix              | `useSocket`, `useAuthStore`      |
| Server Actions | `verbNoun` in `lib/actions/*.actions.ts` | `createRide`, `respondToRequest` |
| Zod schemas    | camelCase with `Schema` suffix           | `createRideSchema`               |
| Constants      | SCREAMING_SNAKE_CASE objects             | `ROUTES.wallet`, `QR.EXPIRY`     |

## Server Actions

- Defined in `lib/actions/*.actions.ts` with `"use server"` directive
- Always validate input with Zod before any DB access
- Return `{ success: true, data }` or `{ success: false, error: string }` shapes
- For insufficient funds, return `{ success: false, error: "INSUFFICIENT_FUNDS", details: InsufficientFundsInfo }`

## TypeScript

- `strict: true` — no `any`, no `// @ts-ignore`
- All component props must have **explicit `interface` definitions** — never inline or implicit
- Prisma returns `Date` objects — format functions and types must accept `string | Date`
- Types are **stack-wide**: if a domain type changes in `types/domain.ts`, every consumer gets a compile error — that's the intent

## Architecture Principles

- **Co-locate logic that changes together** — if a helper only serves one feature, put it near that feature
- **Group code by feature, not by type** — prefer `lib/actions/ride.actions.ts` over `lib/actions.ts`
- **Separate UI, logic, and data fetching** — Server Components fetch, `lib/` transforms, components render
- **Design for replaceability** — minimize coupling so any piece can be swapped or deleted independently
- **Minimize the blast radius of change** — a feature extension should touch as few files as possible
- **One level of abstraction per function** — a function either orchestrates _or_ does detail work, not both
- **Favor pure functions** for business logic — easier to test, no hidden side effects
- **Long, clear names over short, vague names** — `getUserRideHistory` beats `getData`
- **No barrel files** — never create `index.ts` that re-exports from other files; always import directly from the source file to keep traceability and avoid circular deps:

```ts
// ✅
import { formatCurrency } from "@/lib/format";

// ❌
import { formatCurrency } from "@/lib"; // barrel — don't do this
```

## Component Design

- **Single responsibility** — each component has one primary job; if it's doing two things, split it
- **Small and focused** — extract sub-sections into named sub-components when JSX exceeds ~60 lines
- **Props:**
  - Use `camelCase` for all prop names
  - Destructure props in the function signature — not inside the body
  - Every component has a named `interface XxxProps` — no inline or anonymous types
  - Never mutate props; create new objects/arrays for derived values
- **Fragments:** Use `<>...</>` to avoid unnecessary DOM wrapper `<div>`s
- **Custom hooks:** Extract reusable stateful logic into `hooks/useXxx.ts` — not inline inside components

## Immutability

Never mutate state or props directly — always return new objects/arrays:

```ts
// ✅
setItems((prev) => [...prev, newItem]);

// ❌
items.push(newItem); // mutating state
```

## Code Quality

- **No unused imports, variables, or dead code** — remove anything not referenced
- **No commented-out code** — delete it; git history preserves it if needed
- **No unnecessary files or folders** — if a file has no consumers, remove it
- **DRY (Don't Repeat Yourself)** — extract repeated logic into a function, hook, or component; three or more repetitions always warrant extraction

## Code Style

- **No ternary for complex conditions** — use `if`/`else` when a condition has side effects, multiple branches, or is hard to read inline:

```ts
// ✅ Clear
if (status === "ACCEPTED") {
  return "bg-green-100 text-green-800";
}
if (status === "DECLINED") {
  return "bg-red-100 text-red-800";
}
return "bg-slate-100";

// ❌ Unreadable
const cls =
  status === "ACCEPTED"
    ? "bg-green-100 text-green-800"
    : status === "DECLINED"
      ? "bg-red-100 text-red-800"
      : "bg-slate-100";
```

- **Readability over cleverness** — clear code is better than clever one-liners
- **Comments only where necessary** — explain _why_, not _what_; self-documenting names are preferred
- **Consistent naming** — follow the Naming Conventions table above; no abbreviations (`usr`, `req`, `res` → `user`, `request`, `response`)

## Performance

- **Avoid unnecessary re-renders** — use Zustand selectors (not full store subscriptions); memoize only when profiling shows a problem
- **Optimize API calls** — use `Promise.all` for parallel fetches; never fetch sequentially when requests are independent
- **Avoid premature optimization** — profile first, then fix; don't add `useMemo`/`useCallback` speculatively

## Error Handling

- **Handle all Server Action errors** — every action returns `{ success, error }` and every caller checks both branches
- **User-facing feedback** — use `toast.error(...)` for failures, `toast.success(...)` for confirmations; never silently swallow errors
- **Validation at the boundary** — validate with Zod in Server Actions before any DB access; trust internal functions once input is validated

## Logging

- **No `console.log` / `console.info` / `console.debug` in application code** — remove them before committing; they leak internals and pollute production output
- Use `console.warn` for operational warnings (e.g. non-fatal unexpected states) and `console.error` for caught errors that should be visible
- Infrastructure scripts (`server.ts`, `prisma/seed.ts`) are exempt — they use console for startup/seed output and are configured in ESLint accordingly
- Never use `// eslint-disable` to suppress `no-console` warnings — fix the code instead:

```ts
// ✅ Acceptable in Server Actions / API routes
console.error("Unexpected DB error:", err);

// ❌ Never in application code
console.log("user:", userId);
console.info("ride created");
```
