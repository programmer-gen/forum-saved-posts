# Community Forum — Saved Posts

A course-platform discussion feed with an end-to-end **Saved Posts** (bookmark) feature.
Built as a single Next.js (App Router) app with route handlers: PostgreSQL (Docker) +
Drizzle, TanStack Query v5, Zod, next-intl, Vitest. See [NOTES.md](NOTES.md) for design
decisions and trade-offs.

## Setup

Requires Docker (for Postgres) and Node 20+.

```bash
# install
npm install

# start Postgres (also creates the forum_test database used by the tests)
npm run db:up        # = docker compose up -d

# create schema and seed data
npm run db:migrate && npm run db:seed

# start the app (API + UI)
npm run dev          # http://localhost:3000

# run unit + API tests
npm test
```

No `.env` needed locally — the defaults match `docker-compose.yml`
(`postgres://postgres:postgres@localhost:5433/forum` — host port 5433 to avoid
clashing with any local Postgres). Set `DATABASE_URL` to
point anywhere else (see `.env.example`).

Auth is stubbed via the `x-user-id` header; the header is injected by the typed API
client and driven by the user switcher in the UI.

Seeded users and enrollments (4 courses: `c-js`, `c-db`, `c-react`, `c-api`):

| User | Enrollments |
| --- | --- |
| `u-alice` (student) | `c-js`, `c-db`, `c-react` |
| `u-bilal` (student) | `c-js`, `c-api` |
| `u-clara` (student) | `c-db`, `c-react` |
| `u-mod` (moderator) | none — sees every course |

## Handy scripts

```bash
npm run db:generate   # regenerate migrations from src/db/schema.ts
npm run db:studio     # browse the database in Drizzle Studio
npm run test:watch    # vitest in watch mode
npm run build         # production build (type-checks with strict TS)
```

## API surface

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/courses/:courseId/posts` | Paginated course feed, newest first, hydrated with `hasSaved`/`savesCount` |
| POST | `/api/posts/:postId/save` | Save (idempotent; reactivates a soft-deleted save) |
| DELETE | `/api/posts/:postId/save` | Un-save (soft delete) |
| GET | `/api/me/saved` | Current user's saved posts, most-recently-saved first, paginated |
| DELETE | `/api/posts/:postId` | Remove a post (moderator only) |

Status codes: `401` unauthenticated → `404` missing resource → `403` not allowed.
