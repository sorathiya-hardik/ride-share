# Security Policy

## Reporting a Vulnerability

**Do not open a public GitHub issue for security vulnerabilities.**

Email the maintainer directly with:

1. A description of the vulnerability
2. Steps to reproduce
3. Potential impact
4. (Optional) Suggested fix

You will receive a response within 72 hours. Once a fix is confirmed and deployed, the finding will be credited (unless you request otherwise).

---

## Sensitive Areas

These areas carry elevated security risk. Any changes here require extra review:

### Authentication (`app/(auth)/`, `auth.ts`, `lib/actions/auth.actions.ts`)

- Passwords hashed with bcrypt (10 rounds minimum)
- Sessions managed by NextAuth 5 — do not add custom session logic
- `verifySession()` must be called at the top of every authenticated Server Action and Server Component
- Mobile numbers are unique user identifiers — treat as PII

### Wallet (`app/(dashboard)/wallet/`, `lib/actions/wallet.actions.ts`)

- All wallet mutations (deposit, hold, release, refund) are Prisma transactions — never partial updates
- Amount validation: must be positive integers, never float arithmetic for money
- `platformFee` calculation lives in `lib/platformFee.ts` — changes here affect all bookings

### QR Payments (`components/shared/QRCodeDialog.tsx`, `components/shared/QRScannerDialog.tsx`, `app/api/invoice/`)

- QR payloads are signed with `QR_SECRET` (HMAC/JWT) — never embed raw user IDs in unsigned QR codes
- Scanner must verify signature before crediting wallet
- `QR_SECRET` must be at least 32 bytes of random entropy — see README for generation

### Server Actions (`lib/actions/*.actions.ts`)

- Every action must call `verifySession()` before any DB access
- Input validated with Zod schemas before use — never trust raw FormData
- Never expose Prisma errors directly to clients (internal error messages may leak schema)

---

## Input Validation Rules

| Input            | Rule                       | Enforced By                     |
| ---------------- | -------------------------- | ------------------------------- |
| Mobile number    | 10 digits, numeric only    | `signUpSchema` (Zod)            |
| Email            | Valid RFC format, optional | `signUpSchema` (Zod)            |
| Password         | Min 8 chars                | `signUpSchema` (Zod)            |
| Ride price       | Positive number, ≥ 1       | `createRideSchema` (Zod)        |
| Wallet deposit   | Positive integer, min 1    | `walletSchema` (Zod)            |
| Negotiated price | Positive, ≤ original ask   | Server Action logic             |
| QR payload       | HMAC-verified, not expired | `lib/actions/wallet.actions.ts` |

---

## Known Secure Configurations

### Database

- Connection string uses `sslmode=verify-full` (not `require`) to prevent MITM
- Prisma parameterizes all queries — no raw SQL, no injection surface

### HTTP Headers (Next.js)

Configure in `next.config.ts` for production:

```ts
headers: Content-Security-Policy, X-Frame-Options: DENY, X-Content-Type-Options: nosniff, Referrer-Policy: strict-origin-when-cross-origin
```

### Environment Variables

- Never commit `.env` — it is gitignored
- `NEXTAUTH_SECRET` and `QR_SECRET` must be unique per environment
- No secrets in `NEXT_PUBLIC_*` variables (these are bundled into client JS)

---

## OWASP Top 10 Mitigations

| OWASP Risk                    | Mitigation in This Codebase                                                 |
| ----------------------------- | --------------------------------------------------------------------------- |
| A01 Broken Access Control     | `verifySession()` on every Server Action; ownership checks before mutations |
| A02 Cryptographic Failures    | bcrypt for passwords; HMAC for QR; `sslmode=verify-full`                    |
| A03 Injection                 | Prisma parameterized queries; Zod input validation                          |
| A04 Insecure Design           | Wallet uses DB transactions; platform fee not client-supplied               |
| A05 Security Misconfiguration | No raw SQL; strict CSP headers documented                                   |
| A07 Auth Failures             | NextAuth session management; no custom JWT implementation                   |
| A08 Data Integrity Failures   | Server Actions only; no client-supplied computed values                     |
| A10 SSRF                      | No user-supplied URLs fetched server-side                                   |

---

## Dependencies

Run regularly:

```bash
npm audit
```

Patch `high` and `critical` findings before merging any PR. Document exceptions in the PR description with justification.
