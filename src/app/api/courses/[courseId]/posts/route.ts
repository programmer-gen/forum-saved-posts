import { NextRequest, NextResponse } from "next/server";
import { requireUser, HttpError } from "@/server/auth";
import { handleError } from "@/server/http";
import { paginationSchema } from "@/server/validation";
import { canViewCourse } from "@/core/access";
import { getFeed } from "@/server/services/posts.service";
import { db } from "@/db";
import { courses } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ courseId: string }> },
) {
  try {
    const user = await requireUser(req);
    const { courseId } = await params;

    const course = await db.query.courses.findFirst({ where: eq(courses.id, courseId) });
    if (!course) throw new HttpError(404, "COURSE_NOT_FOUND");
    if (!canViewCourse(user, courseId)) throw new HttpError(403, "FORBIDDEN");

    const { page, pageSize } = paginationSchema.parse(
      Object.fromEntries(req.nextUrl.searchParams),
    );
    return NextResponse.json(await getFeed({ courseId, userId: user.id, page, pageSize }));
  } catch (e) {
    return handleError(e);
  }
}
