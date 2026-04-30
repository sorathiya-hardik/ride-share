# Contributing to BikeShare

## Constitution First

Before writing any code, read `.specify/memory/constitution.md`. It is the source of truth for architecture, patterns, and quality gates. PRs that violate the constitution will be rejected.

---

## Branching Strategy

```
main              Production-ready code
feature/<id>-<slug>   e.g. feature/002-realtime-chat
fix/<slug>        e.g. fix/wallet-double-debit
chore/<slug>      e.g. chore/update-dependencies
```

- Branch from `main`
- Keep branches short-lived (≤ 1 week)
- One feature per branch

---

## Commit Message Format

```
<type>(<scope>): <short description>

[optional body — explain WHY, not WHAT]

[optional footer — Breaking Change or issue ref]
```

**Types**: `feat` | `fix` | `chore` | `refactor` | `test` | `docs` | `perf`

**Scope**: `auth` | `ride` | `wallet` | `request` | `invoice` | `ui` | `db` | `config`

**Examples**:

```
feat(ride): add seat availability check before join request
fix(wallet): use DB transaction to prevent double debit
chore(deps): bump zod to 4.3.6
docs(readme): update environment variable table
```

**Breaking changes**:

```
feat(auth)!: replace mobile OTP with password auth

BREAKING CHANGE: removes OTP flow. Existing sessions invalidated.
Update NEXTAUTH_SECRET and notify active users.
```

---

## Pull Request Process

1. **Create spec first** for any new feature — no spec, no merge
2. Open a PR against `main`
3. Fill in the PR template (below)
4. Pass all automated checks (pre-commit hooks + CI)
5. Get at least one approval from a maintainer
6. Squash-merge — keep history clean

### PR Title Format

Same as commit: `feat(scope): description`

### PR Body Checklist

```markdown
## Summary

<!-- What does this PR do? -->

## Spec Reference

<!-- Link to spec file or note "no spec required (chore/fix)" -->

## Changes

<!-- List key files changed -->

## Constitution Compliance

- [ ] `tsc --noEmit` passes (zero type errors)
- [ ] `npm run lint` passes (zero ESLint errors)
- [ ] Server Components have no hooks/event handlers
- [ ] Client Components marked `"use client"`
- [ ] All Server Actions call `verifySession()` first
- [ ] Zod validation on all user inputs
- [ ] Prisma transactions used for multi-step mutations
- [ ] No `any` types introduced
- [ ] No secrets exposed to client
- [ ] Wallet/payment flows use integer amounts (no float)
- [ ] `npm audit` shows no new high/critical vulnerabilities

## Breaking Change?

<!-- If yes: describe migration, bump version, update CHANGELOG.md -->

## Test Coverage

<!-- Describe unit tests added + E2E flows verified -->
```

---

## Running Tests

**Unit tests** (Vitest):

```bash
npx vitest run
```

**Watch mode**:

```bash
npx vitest
```

**E2E tests** (Playwright):

```bash
npx playwright test
```

**Type check**:

```bash
npx tsc --noEmit
```

**Lint**:

```bash
npm run lint
```

---

## Spec Workflow

Every non-trivial feature follows this order:

```
1. spec.md        → describe the feature (screens, API, validation, edge cases)
2. plan.md        → implementation phases
3. tasks.md       → ordered task list
4. Code           → implement tasks
5. Consistency    → verify code matches spec, update spec if needed
6. PR             → includes spec reference
```

New spec files go in `specs/001-bike-ride-sharing-platform/features/<feature-name>/`.

---

## Database Changes

Any Prisma schema change **must**:

1. Update `prisma/schema.prisma`
2. Run `npm run db:migrate` locally
3. Verify migration file is committed (`prisma/migrations/`)
4. Update `specs/001-bike-ride-sharing-platform/data-model.md`
5. Note the change in `CHANGELOG.md` under `[Unreleased]`
6. If it is a breaking schema change, bump the version

Never use `prisma db push` on shared/production databases — migrations only.

---

## Adding New Dependencies

- Justify the addition in the PR description
- Prefer packages already in the stack (avoid duplicating functionality)
- Run `npm audit` after install — fix any new high/critical findings
- Add to the relevant section of `README.md` if it changes the stack

---

## Code Style

- TypeScript `strict: true` — all parameters and return types explicit
- No `any` — use `unknown` and narrow where needed
- Prefer `const` over `let`
- Server Components by default — only `"use client"` when hooks/events needed
- Zustand selectors, never subscribe to entire store
- shadcn components for all UI — no raw HTML buttons/inputs except inside shadcn wrappers
- Tailwind only — no inline `style=` except where Tailwind cannot express the value (document why)
