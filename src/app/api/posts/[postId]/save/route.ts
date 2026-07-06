import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/server/auth";
import { handleError } from "@/server/http";
import { savePost, unsavePost } from "@/server/services/saves.service";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> },
) {
  try {
    const user = await requireUser(req);
    const { postId } = await params;
    return NextResponse.json(await savePost(user, postId));
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> },
) {
  try {
    const user = await requireUser(req);
    const { postId } = await params;
    return NextResponse.json(await unsavePost(user, postId));
  } catch (e) {
    return handleError(e);
  }
}
