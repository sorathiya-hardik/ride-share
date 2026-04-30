---
description: "Use when writing or editing any Next.js page, layout, component, Server Action, or route handler. Covers Next.js 16 App Router rules, async params, Server vs Client Component boundaries, data fetching patterns, optimization, SEO, and accessibility."
applyTo: "**/*.ts, **/*.tsx"
---

# Next.js 16 App Router Rules

## Async Params (BREAKING CHANGE in Next.js 16)

`params` and `searchParams` **must** be awaited — they are now Promises:

```ts
// ✅ Correct
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
}

// ❌ Wrong — will throw in Next.js 16
export default async function Page({ params }: { params: { id: string } }) {
  const { id } = params; // runtime error
}
```

## Routing Conventions

- Use `(folderName)` route groups to organize routes without affecting the URL path
- Define dynamic segments clearly: `[id]`, `[rideId]`, `[bookingId]`
- Use `middleware.ts` (project root: `proxy.ts`) for auth/authorization gating
- `not-found.tsx` for 404, `error.tsx` for errors (must be `"use client"`), `loading.tsx` for Suspense

## Server vs Client Components

- Every file in `app/` is a **Server Component by default**
- Add `"use client"` **only** when the component needs hooks, event handlers, or browser APIs
- Never mark a component `"use client"` just because it renders a Client Component as a child
- Separate UI (Server Component) from interactivity (Client Component) — pass interactive parts as `children`

## Server → Client Boundary Rules

You **cannot** pass these across the RSC boundary as props:

- Component constructors / functions: `icon={Users}` ❌ → pass `icon={<Users size={48} />}` as `ReactNode` ✅
- Class instances with methods
- `onClick` callbacks from Server Components to Client Components

Pure display components (no hooks, no events) should **not** have `"use client"`. Use `children?: ReactNode` for interactive slots instead of `onClick` props.

## Data Fetching

- Fetch data in **Server Components** using Prisma directly — never in Client Components
- **Parallel fetching:** When fetching multiple independent sources, use `Promise.all` to avoid waterfalls:

```ts
// ✅ Parallel
const [user, rides] = await Promise.all([getUser(id), getRides(id)]);

// ❌ Sequential waterfall
const user = await getUser(id);
const rides = await getRides(id);
```

- Mutations go through **Server Actions** (`"use server"` in `lib/actions/`)
- Never duplicate server data in Zustand — stores are for client-only UI state

## Route Handlers

- Placed in `app/api/**/route.ts`
- Use `NextRequest` / `NextResponse` from `next/server`
- Validate all inputs with Zod before processing
- Keep handlers thin — move business logic to `lib/`

## Optimization

- **Images:** Always use `next/image` — never `<img>` tags
- **Fonts:** Use `next/font` for optimized font loading
- **Lazy loading Client Components:** Use `next/dynamic` to reduce initial bundle size:

```ts
import dynamic from "next/dynamic";
const HeavyChart = dynamic(() => import("@/components/shared/HeavyChart"), {
  ssr: false,
});
```

- **Code splitting:** Use `React.lazy` + `Suspense` for large components not needed on initial render
- **List keys:** Always provide a unique stable `key` — never use array `index` for lists that can reorder or change

## SEO & Metadata

- Use `generateMetadata` (not `next/head`) for all page-level metadata:

```ts
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: `Ride ${id}` };
}
```

## Accessibility

- Use semantic HTML: `<nav>`, `<main>`, `<section>`, `<article>`, `<button>` (not `<div onClick>`)
- All interactive elements must be keyboard-navigable
- Add `aria-label` / `aria-describedby` where the visual context is not enough
- Images must have meaningful `alt` text

## Loading & Error States

- Route-level loading: `loading.tsx` with Suspense skeletons
- Route-level errors: `error.tsx` (must be `"use client"`)
- Not-found: `not-found.tsx`
