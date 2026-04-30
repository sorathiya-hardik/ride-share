# Quickstart Guide: Bike Ride-Sharing Platform

**Phase**: 1 (Design & Contracts)  
**Date**: 2026-03-31  
**For**: Developers setting up local development environment

This guide covers prerequisites, installation, configuration, and running the application locally.

---

## Prerequisites

### Required Software

- **Node.js**: 20.x or later ([Download](https://nodejs.org/))
- **PostgreSQL**: 14.x or later ([Download](https://www.postgresql.org/download/))
- **Git**: For version control
- **Code Editor**: VS Code recommended with extensions:
  - Prisma
  - ESLint
  - Tailwind CSS IntelliSense
  - TypeScript

**Verify Installation**:

```bash
node --version   # Should be v20.x or higher
npm --version    # Should be 10.x or higher
psql --version   # Should be 14.x or higher
git --version
```

---

## Installation

### 1. Clone Repository

```bash
git clone <repository-url>
cd ride-share
```

### 2. Install Dependencies

```bash
npm install
```

**Expected Duration**: ~2-3 minutes

**Dependencies Installed**:

- Next.js 16.2.1 (framework)
- React 19 (UI library)
- Prisma 7.6 (ORM)
- Socket.IO 4.8 (real-time)
- shadcn UI + Tailwind CSS v4 (styling)
- Zustand 5.0 (state management)
- NextAuth 5.0 (authentication)
- Zod 4.3 (validation)
- @react-pdf/renderer (PDF generation)
- qrcode + jsqr (QR code handling)

---

## Database Setup

### 3. Create PostgreSQL Database

**Option A: Using psql (command line)**:

```bash
psql postgres

# In psql:
CREATE DATABASE rideshare;
CREATE USER rideshare_user WITH PASSWORD 'your_password_here';
GRANT ALL PRIVILEGES ON DATABASE rideshare TO rideshare_user;
\q
```

**Option B: Using pgAdmin (GUI)**:

1. Open pgAdmin
2. Right-click "Databases" → Create → Database
3. Name: `rideshare`
4. Owner: Create new role `rideshare_user` with password

---

### 4. Configure Environment Variables

Create `.env` file in project root:

```bash
cp .env.example .env
```

**Edit `.env` with your configuration**:

```env
# Database
DATABASE_URL="postgresql://rideshare_user:your_password_here@localhost:5432/rideshare"

# Next.js
NEXT_PUBLIC_URL="http://localhost:3000"
NODE_ENV="development"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here-generate-with-openssl-rand-base64-32"

# QR Code Security
QR_SECRET="your-qr-secret-key-here-generate-with-openssl-rand-base64-32"

# Socket.IO (optional customization)
SOCKET_PORT=3000
```

**Generate Secrets** (Linux/macOS):

```bash
# Generate NEXTAUTH_SECRET
openssl rand -base64 32

# Generate QR_SECRET
openssl rand -base64 32
```

**Windows (PowerShell)**:

```powershell
# Generate secure random string
-join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
```

---

### 5. Initialize Database Schema

**Run Prisma migrations**:

```bash
npm run db:migrate
```

**What this does**:

- Applies all Prisma migrations from `prisma/migrations/`
- Creates tables: User, Ride, JoinRequest, Booking, WalletTransaction, Notification
- Sets up indexes and constraints

**Expected Output**:

```
Prisma schema loaded from prisma/schema.prisma
Datasource "db": PostgreSQL database "rideshare", schema "public"

Running migration: 20260331_init
✔ Generated Prisma Client
```

**Generate Prisma Client**:

```bash
npm run db:generate
```

**What this does**:

- Generates TypeScript types from Prisma schema
- Creates type-safe database client in `node_modules/@prisma/client`

---

### 6. Seed Database (Optional)

Populate database with sample data for development:

```bash
npm run db:seed
```

**What this seeds**:

- 5 test users (passwords: `password123`)
- 10 sample rides (various origins/destinations)
- 15 join requests (various statuses)
- 5 confirmed bookings
- Wallet transactions for each booking
- Notifications for each user

**Test Accounts**:

- **Mobile**: `9876543210`, **Password**: `password123` (Rider)
- **Mobile**: `9876543211`, **Password**: `password123` (Passenger)
- **Mobile**: `9876543212`, **Password**: `password123` (Both)

---

## Running the Application

### 7. Start Development Server

```bash
npm run dev
```

**What this starts**:

- Next.js development server at `http://localhost:3000`
- Socket.IO server attached to HTTP server (same port)
- Hot Module Replacement (HMR) enabled
- TypeScript compilation in watch mode

**Expected Output**:

```bash
> Ready on http://localhost:3000
> Socket.IO server initialized
> Prisma Client connected
```

**Open in Browser**: [http://localhost:3000](http://localhost:3000)

---

### 8. Verify Setup

**Health Checks**:

1. **Home Page**: Should load without errors
2. **Sign Up**: Create a new account at `/sign-up`
3. **Sign In**: Log in with test account (mobile: `9876543210`, password: `password123`)
4. **Dashboard**: Should display "Good morning/afternoon/evening, [Name]"
5. **Create Ride**: Fill form, verify price calculation with platform fee
6. **WebSocket Connection**: Check browser console for "Socket connected" message

**Browser Console** (press F12):

```
[Socket] connected
[Socket] auth:join emitted
User joined room: user:clxyz123...
```

---

## Development Workflow

### File Watching

All file changes trigger automatic updates:

- **TypeScript/React**: Hot reload via Next.js Fast Refresh
- **Tailwind CSS**: Recompiles on save
- **Prisma Schema**: Run `npm run db:generate` manually after changes
- **Environment Variables**: Restart server after `.env` changes

### Database Changes

**After modifying `prisma/schema.prisma`**:

```bash
# Create migration
npm run db:migrate

# Regenerate Prisma Client
npm run db:generate

# Restart dev server
npm run dev
```

### Code Formatting

```bash
# Format all files
npm run lint
```

---

## Testing

### Run Unit Tests (Vitest)

```bash
npm run test
```

**Test Files Location**: `tests/unit/**/*.test.ts`

### Run E2E Tests (Playwright)

```bash
# Install Playwright browsers (first time only)
npx playwright install

# Run E2E tests
npm run test:e2e
```

**Test Files Location**: `tests/e2e/**/*.spec.ts`

---

## Common Issues & Solutions

### Issue 1: Database Connection Error

**Error**: `Can't reach database server at localhost:5432`

**Solution**:

1. Verify PostgreSQL is running: `sudo systemctl status postgresql` (Linux) or check Services (Windows)
2. Check DATABASE_URL in `.env` matches your database credentials
3. Test connection: `psql -U rideshare_user -d rideshare -h localhost`

---

### Issue 2: Port Already in Use

**Error**: `Port 3000 is already in use`

**Solution**:

```bash
# Find process using port 3000
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Kill the process
kill -9 <PID>  # macOS/Linux
taskkill /PID <PID> /F  # Windows

# Or use a different port
PORT=3001 npm run dev
```

---

### Issue 3: Prisma Client Not Generated

**Error**: `Cannot find module '@prisma/client'`

**Solution**:

```bash
npm run db:generate
npm run dev
```

---

### Issue 4: TypeScript Errors

**Error**: `Type error: Property 'x' does not exist on type 'Y'`

**Solution**:

```bash
# Clear Next.js cache
rm -rf .next

# Regenerate Prisma types
npm run db:generate

# Restart TypeScript server in VS Code
Cmd/Ctrl + Shift + P → "TypeScript: Restart TS Server"
```

---

### Issue 5: Socket.IO Not Connecting

**Error**: Browser console shows "Socket connection error"

**Solution**:

1. Verify `NEXT_PUBLIC_URL` in `.env` matches `http://localhost:3000`
2. Check no CORS errors in browser console
3. Restart dev server: `Ctrl+C` then `npm run dev`
4. Clear browser cache and reload

---

## Prisma Studio (Database GUI)

View and edit database records in a browser-based GUI:

```bash
npm run db:studio
```

**Opens**: [http://localhost:5555](http://localhost:5555)

**Features**:

- Browse all tables (User, Ride, Booking, etc.)
- Edit records inline
- Filter and search
- Useful for debugging and manual data entry

---

## VS Code Debug Configuration

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: debug server-side",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev"
    },
    {
      "name": "Next.js: debug client-side",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:3000"
    }
  ]
}
```

**Usage**: Press F5 to start debugging with breakpoints

---

## Project Scripts Reference

| Script        | Command              | Purpose                       |
| ------------- | -------------------- | ----------------------------- |
| `dev`         | `tsx server.ts`      | Start development server      |
| `build`       | `next build`         | Build production bundle       |
| `start`       | `next start`         | Start production server       |
| `lint`        | `eslint`             | Run linter                    |
| `db:push`     | `prisma db push`     | Push schema without migration |
| `db:migrate`  | `prisma migrate dev` | Create and apply migration    |
| `db:generate` | `prisma generate`    | Generate Prisma Client        |
| `db:seed`     | `tsx prisma/seed.ts` | Seed database with test data  |
| `db:studio`   | `prisma studio`      | Open Prisma Studio GUI        |
| `test`        | `vitest`             | Run unit tests                |
| `test:e2e`    | `playwright test`    | Run E2E tests                 |

---

## Production Build

### Build for Production

```bash
npm run build
```

**Output**:

- Optimized bundles in `.next/` directory
- Static assets generated
- Server-side code bundled

### Start Production Server

```bash
npm run start
```

**Serves**: Production-optimized app at `http://localhost:3000`

**Note**: Requires `NODE_ENV=production` and production DATABASE_URL in `.env`

---

## Next Steps

After successful setup:

1. ✅ **Explore Codebase**: Start with `app/` directory structure
2. ✅ **Read Documentation**: Check `specs/001-bike-ride-sharing-platform/` for design docs
3. ✅ **Review Constitution**: See `CLAUDE.md` and `.specify/memory/constitution.md` for development rules
4. ✅ **Run Tests**: Verify all tests pass before making changes
5. ✅ **Create Feature Branch**: Follow `###-feature-name` naming convention
6. ✅ **Start Coding**: Reference `plan.md`, `data-model.md`, and `contracts/` for implementation guidance

---

## Support & Resources

- **Next.js Docs**: [https://nextjs.org/docs](https://nextjs.org/docs)
- **Prisma Docs**: [https://www.prisma.io/docs](https://www.prisma.io/docs)
- **Socket.IO Docs**: [https://socket.io/docs/v4/](https://socket.io/docs/v4/)
- **shadcn UI**: [https://ui.shadcn.com/](https://ui.shadcn.com/)
- **Tailwind CSS**: [https://tailwindcss.com/docs](https://tailwindcss.com/docs)

**Need Help?** Check existing issues or create a new one in the repository.

---

**Last Updated**: 2026-03-31  
**Version**: 1.0.0
