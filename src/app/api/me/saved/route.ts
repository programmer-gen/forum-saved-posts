import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/server/auth";
import { handleError } from "@/server/http";
import { paginationSchema } from "@/server/validation";
import { getSavedList } from "@/server/services/saves.service";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser(req);
    const { page, pageSize } = paginationSchema.parse(
      Object.fromEntries(req.nextUrl.searchParams),
    );
    return NextResponse.json(await getSavedList(user, page, pageSize));
  } catch (e) {
    return handleError(e);
  }
}
