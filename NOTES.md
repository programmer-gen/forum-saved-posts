# NOTES

## Setup

```bash
npm install
npm run db:up        # Postgres via docker compose (also creates the test database)
npm run db:migrate && npm run db:seed
npm run dev          # http://localhost:3000
npm test
```

## Design decisions

**Schema.** One `saved_posts` row per (user, post), forever. Un-save sets `deletedAt`
instead of deleting, so history survives, and re-saving clears `deletedAt` on the same
row rather than inserting a new one. The unique index on `(userId, postId)` is what
actually guarantees you can't get duplicate active saves. `post_id` cascades on delete,
so when a moderator removes a post its saves go with it.

**Idempotency and concurrency.** The save/un-save decision (create vs reactivate vs
no-op) lives in pure functions in `src/core/save-post.ts` so it can be unit tested
without touching a database. The write itself is `INSERT … ON CONFLICT DO UPDATE`:
if two save requests race, they collapse into the same row. There's a `findFirst`
before the write, but that's just to skip the write when nothing would change —
the unique index plus the upsert is what makes it correct.

**Auth.** Stubbed with an `x-user-id` header, as the brief allows. `requireUser`
loads the user's role and enrollments on each request. I went with a per-route helper
rather than Next middleware because middleware runs on the edge runtime, where the
node-postgres pool can't live. Errors come back 401 before 404 before 403. The saved list
endpoint is `/api/me/saved` — there's no user id in the path to tamper with.

One trade-off worth naming: returning 403 when a student hits a post outside their
enrollment leaks that the post exists. Fine for a course forum; in anything
privacy-sensitive I'd return 404 there instead.

**Saved flags.** `hasSaved`/`savesCount` for a page of posts is three queries total
(the page itself, grouped counts, the user's own saves), all keyed by `inArray` on
the page's post ids. Page size doesn't change the query count.

**i18n.** next-intl, but without locale routing — the locale comes from a cookie read
in `src/i18n/request.ts`, and anything unrecognized falls back to `en`. Two catalogs,
`en` and `fr`. I didn't build a locale switcher; to see French, run
`document.cookie = "locale=fr"` in the console and reload. `<html lang>` follows.

**Tests.** The connection string is env-driven (`DATABASE_URL`) and migrate/seed are
plain importable functions, so the API tests run the real route handlers against a
throwaway `forum_test` database (created by the compose init script) built from the
actual migration files. Test files run serially — they share that database.

## Descoped

- Cursor pagination — offset is fine at this size, and the API shape wouldn't change.
- Likes/comments/views. The brief mentions them as product context, but Saved Posts
  doesn't need them, so they don't exist here at all.
- Rate limiting, real sessions.
- A moderator UI. The `DELETE /api/posts/:id` endpoint, its auth check, and a test
  for the student-gets-403 case are all there; I didn't spend UI time on it.

## With another day

A hosted Postgres (e.g. Neon) so the Vercel deployment has a database — the code
already reads `DATABASE_URL`, so it's config, not code. Then cursor pagination, a
Playwright run of the save/unsave toggle, and an optimistic update for the saved list
itself — right now only the feed updates optimistically and the saved list refetches.
