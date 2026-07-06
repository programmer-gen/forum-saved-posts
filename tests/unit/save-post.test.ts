import { describe, it, expect } from "vitest";
import { decideSave, decideUnsave, countActiveSaves } from "@/core/save-post";
import { canViewPost, canDeletePost } from "@/core/access";

const active = { deletedAt: null };
const softDeleted = { deletedAt: new Date("2026-01-01") };

describe("decideSave", () => {
  it("creates when no record exists", () => {
    expect(decideSave(null)).toBe("create");
  });
  it("reactivates a soft-deleted record instead of duplicating", () => {
    expect(decideSave(softDeleted)).toBe("reactivate");
  });
  it("is a no-op when already actively saved (idempotent)", () => {
    expect(decideSave(active)).toBe("noop");
  });
});

describe("decideUnsave", () => {
  it("soft-deletes an active save", () => {
    expect(decideUnsave(active)).toBe("softDelete");
  });
  it("is a no-op when already un-saved", () => {
    expect(decideUnsave(softDeleted)).toBe("noop");
  });
  it("is a no-op when never saved", () => {
    expect(decideUnsave(null)).toBe("noop");
  });
});

describe("countActiveSaves", () => {
  it("counts only active records", () => {
    expect(countActiveSaves([active, softDeleted, active])).toBe(2);
  });
  it("returns 0 for empty", () => {
    expect(countActiveSaves([])).toBe(0);
  });
});

describe("access", () => {
  const student = { id: "u1", role: "student" as const, enrolledCourseIds: ["c-js"] };
  const mod = { id: "m1", role: "moderator" as const, enrolledCourseIds: [] };

  it("student can view posts in enrolled course", () => {
    expect(canViewPost(student, { courseId: "c-js" })).toBe(true);
  });
  it("student cannot view posts outside enrollment", () => {
    expect(canViewPost(student, { courseId: "c-db" })).toBe(false);
  });
  it("moderator can view any post", () => {
    expect(canViewPost(mod, { courseId: "c-db" })).toBe(true);
  });
  it("only moderator can delete", () => {
    expect(canDeletePost(student)).toBe(false);
    expect(canDeletePost(mod)).toBe(true);
  });
});
