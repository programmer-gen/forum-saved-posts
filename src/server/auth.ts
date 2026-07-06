import { db } from "@/db";
import { enrollments, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import type { CurrentUser } from "@/core/types";

export class HttpError extends Error {
  constructor(public status: number, public code: string) {
    super(code);
  }
}

// Per-route helper instead of middleware: middleware runs on the edge runtime,
// where the better-sqlite3 client can't go, and this keeps auth visible per handler.
export async function requireUser(req: Request): Promise<CurrentUser> {
  const userId = req.headers.get("x-user-id");
  if (!userId) throw new HttpError(401, "UNAUTHENTICATED");

  const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
  if (!user) throw new HttpError(401, "UNAUTHENTICATED");

  const rows = await db
    .select({ courseId: enrollments.courseId })
    .from(enrollments)
    .where(eq(enrollments.userId, userId));

  return { id: user.id, role: user.role, enrolledCourseIds: rows.map((r) => r.courseId) };
}
