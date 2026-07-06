# NOTES

## Setup

```bash
npm install
npm run db:migrate && npm run db:seed
npm run dev          # http://localhost:3000
npm test             # unit + API tests (uses a throwaway test.db)
```

## Key decisions

- **Schema**: single `saved_posts` row per (user, post); soft delete via `deletedAt`;
  `UNIQUE(userId, postId)` makes duplicate active saves structurally impossible.
  `saved_posts.post_id` has `ON DELETE CASCADE`, so a moderator deleting a post
  removes its saves in the same statement.
- **Concurrency & idempotency**: `decideSave`/`decideUnsave` are pure, DB-free functions
  (unit-tested); persistence uses `INSERT … ON CONFLICT DO UPDATE`, so racing
  save requests collapse into one row. The check-then-act read is a fast path for
  no-ops — the unique index + upsert is what actually protects correctness.
- **Auth**: stubbed via the `x-user-id` header; `requireUser` loads role + enrollments.
  It's a per-route helper rather than middleware because middleware runs on the edge
  runtime, where the better-sqlite3 client can't go. Ordering: 401 → 404 → 403.
  The saved list lives at `/api/me/saved`, so reading another user's list is
  structurally impossible.
- **hasSaved/savesCount hydration**: 3 constant queries per page (posts, grouped
  counts, user's saves via `inArray`) — O(1) queries regardless of page size, no N+1.
- **403 vs 404 trade-off**: returning 403 for unenrolled access leaks post existence;
  acceptable here, would return 404 in a privacy-sensitive product.
- **i18n**: next-intl without locale routing — a `locale` cookie read in
  `src/i18n/request.ts`, no middleware. Two catalogs ship (`en`, `ur`); plural rules
  are exercised via `savesCount`. There's deliberately no locale switcher in the UI —
  to see the second locale, set the cookie in the browser console
  (`document.cookie = "locale=ur"`) and reload; `<html lang>`/`dir` follow it
  (Urdu renders RTL).
- **Testing seam**: the DB file is env-driven (`DB_FILE`), and migrate/seed are
  importable functions — API tests run the real route handlers against a
  throwaway `test.db`.

## Descoped

Offset pagination (cursor would be next), comments/likes as data (display-only),
rate limiting, real sessions, moderator UI beyond the delete endpoint.

## With another day

Cursor pagination, Postgres via docker-compose (2-file swap thanks to Drizzle),
Playwright e2e for the toggle flow, optimistic update for the saved-list view itself.
