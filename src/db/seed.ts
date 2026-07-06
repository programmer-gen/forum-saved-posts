import { db } from "./index";
import { users, courses, enrollments, posts, savedPosts } from "./schema";

export async function seed() {
  // wipe in FK-safe order
  await db.delete(savedPosts);
  await db.delete(posts);
  await db.delete(enrollments);
  await db.delete(courses);
  await db.delete(users);

  await db.insert(users).values([
    { id: "u-alice", name: "Alice", role: "student" },
    { id: "u-bilal", name: "Bilal", role: "student" },
    { id: "u-clara", name: "Clara", role: "student" },
    { id: "u-mod", name: "Morgan", role: "moderator" },
  ]);

  await db.insert(courses).values([
    { id: "c-js", title: "Intro to JavaScript" },
    { id: "c-db", title: "Databases 101" },
    { id: "c-react", title: "React Fundamentals" },
    { id: "c-api", title: "Web APIs & Auth" },
  ]);

  // Every student has a different enrollment set.
  // Bilal is NOT in c-db → that's the 403 case the API tests rely on.
  await db.insert(enrollments).values([
    { userId: "u-alice", courseId: "c-js" },
    { userId: "u-alice", courseId: "c-db" },
    { userId: "u-alice", courseId: "c-react" },
    { userId: "u-bilal", courseId: "c-js" },
    { userId: "u-bilal", courseId: "c-api" },
    { userId: "u-clara", courseId: "c-db" },
    { userId: "u-clara", courseId: "c-react" },
  ]);

  // even index → c-js, odd index → c-db (ids stay p-1..p-12 — tests reference them)
  const POST_CONTENT: { title: string; body: string }[] = [
    { title: "Why does [] + [] return an empty string?", body: "I ran [] + [] in the console expecting an error, but got \"\". Digging in, both arrays get coerced to primitives via toString() before the + applies. Sharing my notes on the full coercion chain here." },
    { title: "Normalization vs. denormalization for a course catalog", body: "Our assignment schema has courses, sections, and instructors. I went full 3NF and now my queries have five joins. When is it acceptable to denormalize for read-heavy workloads?" },
    { title: "let vs const — my mental model after week 2", body: "I used to default to let everywhere. After the exercises this week, I now start with const and only downgrade when reassignment is genuinely needed. It caught two bugs in my own homework." },
    { title: "Composite primary keys tripped me up", body: "The enrollments table uses (user_id, course_id) as its primary key. I kept trying to add an id column out of habit. Turns out the composite key IS the identity — writing up what convinced me." },
    { title: "Closures finally clicked — a loop counter example", body: "The classic for-loop-with-setTimeout question came up in the lab. Rewriting it with let (block scoping) versus var made closures click for me. Posting my before/after snippets." },
    { title: "When should I add an index?", body: "I added indexes to every column in my practice schema and inserts got noticeably slower. The instructor said to index what you filter and join on, not everything. Benchmarks inside." },
    { title: "Array.prototype.reduce is not scary", body: "I avoided reduce for weeks. Then I rewrote three of my map+filter chains with it and the intent got clearer, not worse. Here are the three refactors with commentary." },
    { title: "Foreign keys caught my bug before my tests did", body: "I had a seeding script inserting posts before courses existed. With FK enforcement on, SQLite rejected it immediately. Lesson: turn foreign_keys ON in dev, not just prod." },
    { title: "Debugging async/await with the network tab", body: "My fetch chain resolved in the wrong order and the UI flickered. Stepping through with the network tab + await made the race obvious. Short write-up with screenshots." },
    { title: "Soft deletes vs. hard deletes for user content", body: "Our forum assignment wants un-save to be reversible. I compared a deleted_at column against actually deleting rows — soft delete keeps history and makes 'restore' trivial." },
    { title: "Template literals cleaned up my string mess", body: "I refactored my string concatenation homework to template literals and nested ternaries became readable interpolations. Also discovered tagged templates exist — anyone used them?" },
    { title: "EXPLAIN QUERY PLAN is my new best friend", body: "SQLite's EXPLAIN QUERY PLAN showed my 'fast' query was doing a full table scan. One covering index later it's using the index only. Posting the before/after plans." },
  ];

  // posts for the two newer courses (explicit courseId, ids continue from p-13)
  const EXTRA_POSTS: { courseId: string; title: string; body: string }[] = [
    { courseId: "c-react", title: "useEffect is not a lifecycle method", body: "I kept mapping componentDidMount onto useEffect and it bit me. Thinking in synchronization — 'keep this effect in sync with these deps' — fixed my mental model. Notes and examples inside." },
    { courseId: "c-react", title: "Lifting state up vs. context — where's the line?", body: "My component tree got prop-drilly, so I reached for context everywhere. The lab feedback said context is for truly global data. Here's how I split it: lift for siblings, context for app-wide." },
    { courseId: "c-react", title: "Keys in lists — why index broke my form", body: "Using the array index as a key worked until items got reordered and my inputs kept the wrong values. Switching to stable ids fixed it. Minimal repro attached." },
    { courseId: "c-api", title: "401 vs 403 — I finally get the difference", body: "401 means 'I don't know who you are', 403 means 'I know who you are and the answer is no'. Once I mapped that to my middleware order, my handlers got much cleaner." },
    { courseId: "c-api", title: "Idempotency keys for POST endpoints", body: "Our assignment says saving twice must not double-count. I compared unique constraints + upsert against idempotency-key headers. For this case the DB constraint wins — simpler and race-safe." },
    { courseId: "c-api", title: "Cookies vs. Authorization headers for sessions", body: "Wrote up the trade-offs I found: cookies get CSRF but work with SSR out of the box; bearer tokens dodge CSRF but you own storage and refresh. Curious what others chose." },
  ];

  const now = Date.now();
  await db.insert(posts).values([
    ...POST_CONTENT.map((content, i) => ({
      id: `p-${i + 1}`,
      courseId: i % 2 === 0 ? "c-js" : "c-db",
      authorId: ["u-alice", "u-bilal", "u-clara"][i % 3]!,
      title: content.title,
      body: content.body,
      createdAt: new Date(now - i * 3_600_000), // 1 hr apart → tests ordering
    })),
    ...EXTRA_POSTS.map((content, i) => ({
      id: `p-${POST_CONTENT.length + i + 1}`,
      courseId: content.courseId,
      authorId: ["u-clara", "u-alice", "u-bilal"][i % 3]!,
      title: content.title,
      body: content.body,
      createdAt: new Date(now - (POST_CONTENT.length + i) * 3_600_000),
    })),
  ]);

  // a pre-existing save + one soft-deleted save (tests reactivation path)
  await db.insert(savedPosts).values([
    { id: "s-1", userId: "u-alice", postId: "p-1", savedAt: new Date(now), deletedAt: null },
    { id: "s-2", userId: "u-alice", postId: "p-3", savedAt: new Date(now - 9e6), deletedAt: new Date(now - 8e6) },
  ]);

  console.log("Seeded ✔");
}

// run directly: npm run db:seed
// (argv check instead of require.main — this module is also imported by vitest, which runs ESM)
if (process.argv[1]?.endsWith("seed.ts")) {
  seed();
}