// Runs the real route handlers against the throwaway forum_test database
// (DATABASE_URL is set in vitest.config.ts; the DB is created by docker compose).
import { beforeAll, afterAll, describe, it, expect } from "vitest";
import { NextRequest } from "next/server";

beforeAll(async () => {
  const { migrate } = await import("drizzle-orm/node-postgres/migrator");
  const { db } = await import("@/db");
  await migrate(db, { migrationsFolder: "./drizzle" });
  const { seed } = await import("@/db/seed");
  await seed();
});

afterAll(async () => {
  const { pool } = await import("@/db");
  await pool.end();
});

function reqAs(userId: string | null, url: string, method = "GET") {
  const headers = new Headers();
  if (userId) headers.set("x-user-id", userId);
  return new NextRequest(new Request(`http://test${url}`, { method, headers }));
}

describe("authorization boundaries", () => {
  it("401 without x-user-id", async () => {
    const { GET } = await import("@/app/api/courses/[courseId]/posts/route");
    const res = await GET(reqAs(null, "/api/courses/c-js/posts"), {
      params: Promise.resolve({ courseId: "c-js" }),
    });
    expect(res.status).toBe(401);
  });

  it("403 for a student outside the course", async () => {
    const { GET } = await import("@/app/api/courses/[courseId]/posts/route");
    // Bilal is only enrolled in c-js
    const res = await GET(reqAs("u-bilal", "/api/courses/c-db/posts"), {
      params: Promise.resolve({ courseId: "c-db" }),
    });
    expect(res.status).toBe(403);
  });

  it("404 for a missing post", async () => {
    const { POST } = await import("@/app/api/posts/[postId]/save/route");
    const res = await POST(reqAs("u-alice", "/api/posts/nope/save", "POST"), {
      params: Promise.resolve({ postId: "nope" }),
    });
    expect(res.status).toBe(404);
  });

  it("/api/me returns the caller's role and enrollments", async () => {
    const { GET } = await import("@/app/api/me/route");
    const res = await GET(reqAs("u-bilal", "/api/me"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.role).toBe("student");
    expect([...body.enrolledCourseIds].sort()).toEqual(["c-api", "c-js"]);
  });

  it("403 when a student tries the moderator delete", async () => {
    const { DELETE } = await import("@/app/api/posts/[postId]/route");
    const res = await DELETE(reqAs("u-alice", "/api/posts/p-1", "DELETE"), {
      params: Promise.resolve({ postId: "p-1" }),
    });
    expect(res.status).toBe(403);
  });
});

describe("happy path + idempotency", () => {
  it("save → appears in saved list; second save doesn't double-count", async () => {
    const save = (await import("@/app/api/posts/[postId]/save/route")).POST;
    const saved = (await import("@/app/api/me/saved/route")).GET;

    await save(reqAs("u-bilal", "/api/posts/p-3/save", "POST"), {
      params: Promise.resolve({ postId: "p-3" }),
    });
    await save(reqAs("u-bilal", "/api/posts/p-3/save", "POST"), {
      params: Promise.resolve({ postId: "p-3" }),
    }); // idempotent

    const res = await saved(reqAs("u-bilal", "/api/me/saved"));
    const body = await res.json();
    const entry = body.items.find((p: { id: string }) => p.id === "p-3");
    expect(entry).toBeDefined();
    expect(body.items.filter((p: { id: string }) => p.id === "p-3")).toHaveLength(1);
    // saved list must hydrate both flags too (requirement 4)
    expect(entry.hasSaved).toBe(true);
    expect(entry.savesCount).toBeGreaterThanOrEqual(1);
  });

  it("unsave removes it from the saved list; re-save reactivates", async () => {
    const { POST, DELETE } = await import("@/app/api/posts/[postId]/save/route");
    const saved = (await import("@/app/api/me/saved/route")).GET;
    const ctx = { params: Promise.resolve({ postId: "p-3" }) };

    await DELETE(reqAs("u-bilal", "/api/posts/p-3/save", "DELETE"), ctx);
    let body = await (await saved(reqAs("u-bilal", "/api/me/saved"))).json();
    expect(body.items.some((p: { id: string }) => p.id === "p-3")).toBe(false);

    await POST(reqAs("u-bilal", "/api/posts/p-3/save", "POST"), {
      params: Promise.resolve({ postId: "p-3" }),
    });
    body = await (await saved(reqAs("u-bilal", "/api/me/saved"))).json();
    expect(body.items.filter((p: { id: string }) => p.id === "p-3")).toHaveLength(1);
  });

  it("feed hydrates hasSaved and savesCount", async () => {
    const { GET } = await import("@/app/api/courses/[courseId]/posts/route");
    // Alice has p-1 actively saved from the seed
    const res = await GET(reqAs("u-alice", "/api/courses/c-js/posts"), {
      params: Promise.resolve({ courseId: "c-js" }),
    });
    const body = await res.json();
    const p1 = body.items.find((p: { id: string }) => p.id === "p-1");
    expect(p1.hasSaved).toBe(true);
    expect(p1.savesCount).toBeGreaterThanOrEqual(1);
  });
});
