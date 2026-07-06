import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/server/auth";
import { handleError } from "@/server/http";

// Current user's profile: role + enrollments (drives enrollment-aware UI).
export async function GET(req: NextRequest) {
  try {
    const user = await requireUser(req);
    return NextResponse.json(user);
  } catch (e) {
    return handleError(e);
  }
}
