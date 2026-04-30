# BikeShare

A responsive web-based bike ride-sharing platform that connects riders and passengers for short-distance travel. Riders post routes with pricing, passengers discover and request to join, and payments flow through an in-app wallet with QR-based offline support.

---

## Tech Stack

| Layer      | Technology                                     |
| ---------- | ---------------------------------------------- |
| Framework  | Next.js 16.2.1 (App Router, Server Components) |
| Language   | TypeScript 5+ (strict mode)                    |
| Database   | PostgreSQL + Prisma 7.6                        |
| Auth       | NextAuth 5.0 (beta)                            |
| Real-time  | Socket.IO 4.8                                  |
| UI         | React 19 + shadcn UI + Tailwind CSS v4         |
| State      | Zustand 5.0 (client-only)                      |
| Validation | Zod 4.3                                        |
| Testing    | Vitest (unit) + Playwright (E2E)               |

---

## Features

- **Ride creation** — post a bike ride with route, time, and price per seat
- **Ride discovery** — searchable/filterable list of available rides
- **Join requests** — request to join a ride; rider can accept or reject
- **Price negotiation** — passengers can counter-offer before confirmation
- **Wallet** — in-app balance with QR-based offline top-up and payments
- **PDF invoices** — downloadable receipt per completed booking
- **Ride history** — tabbed view of created / joined / completed rides
- **Real-time updates** — Socket.IO events for request/booking state changes

---

## Prerequisites

- Node.js 20+
- PostgreSQL 14+
- Git

---

## Local Setup

### 1. Clone and install

```bash
git clone <repository-url>
cd ride-share
npm install
```

### 2. Create PostgreSQL database

```bash
psql postgres
# Inside psql:
CREATE DATABASE rideshare;
CREATE USER rideshare_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE rideshare TO rideshare_user;
\q
```

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://rideshare_user:your_password@localhost:5432/rideshare?sslmode=verify-full"

NEXT_PUBLIC_URL="http://localhost:3000"
NODE_ENV="development"

NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="<openssl rand -base64 32>"

QR_SECRET="<openssl rand -base64 32>"
```

Generate secrets:

```bash
openssl rand -base64 32   # run twice — once for NEXTAUTH_SECRET, once for QR_SECRET
```

### 4. Run migrations and generate client

```bash
npm run db:migrate
npm run db:generate
```

### 5. (Optional) Seed sample data

```bash
npm run db:seed
```

Seed creates 5 users. Test credentials: mobile `9876543210` / password `password123`.

### 6. Start the dev server

```bash
npm run dev
```

App runs at [http://localhost:3000](http://localhost:3000). Socket.IO shares the same port.

---

## NPM Scripts

| Script                | Purpose                                  |
| --------------------- | ---------------------------------------- |
| `npm run dev`         | Start Next.js + Socket.IO dev server     |
| `npm run build`       | Production build                         |
| `npm run start`       | Start production server                  |
| `npm run lint`        | ESLint check                             |
| `npm run db:migrate`  | Run Prisma migrations                    |
| `npm run db:generate` | Regenerate Prisma client                 |
| `npm run db:push`     | Push schema without migration (dev only) |
| `npm run db:seed`     | Populate sample data                     |
| `npm run db:studio`   | Open Prisma Studio                       |

---

## Architecture Overview

```
app/
  (auth)/           Sign-in, sign-up pages
  (dashboard)/      All authenticated pages (dashboard, find-ride, create-ride, wallet, history)
  api/
    auth/           NextAuth route handler
    invoice/        PDF invoice download endpoint

components/
  shared/           Feature-level components (RideCard, Sidebar, modals, etc.)
  ui/               shadcn UI primitives

lib/
  actions/          Server Actions (auth, ride, request, wallet, invoice)
  db.ts             Prisma client singleton
  session.ts        Session utilities
  validators.ts     Zod schemas

stores/             Zustand stores (auth, notification, ride, ui)
prisma/
  schema.prisma     Data model (User, Ride, JoinRequest, Booking, WalletTransaction, Notification)
```

**Data flow**: Server Components fetch via Prisma → serialize → pass to Client Components.  
**Mutations**: Server Actions only — no raw `fetch("/api/...")` for data writes.  
**Real-time**: Socket.IO emits on Server Action completion; client subscribes in `useSocket`.

---

## Specification Docs

Full design artifacts live in `specs/001-bike-ride-sharing-platform/`:

- `spec.md` — Feature specification
- `plan.md` — Implementation plan
- `tasks.md` — Task breakdown
- `contracts/api-routes.md` — Server Action contracts
- `contracts/websocket-events.md` — Socket.IO event contracts
- `contracts/component-props.md` — Component TypeScript interfaces
- `quickstart.md` — Detailed setup guide

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

See [SECURITY.md](SECURITY.md).

## Changelog

See [CHANGELOG.md](CHANGELOG.md).
