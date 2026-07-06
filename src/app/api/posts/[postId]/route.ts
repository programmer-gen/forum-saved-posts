import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/server/auth";
import { handleError } from "@/server/http";
import { deletePost } from "@/server/services/saves.service";

// DELETE a post (moderator only).
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> },
) {
  try {
    const user = await requireUser(req);
    const { postId } = await params;
    return NextResponse.json(await deletePost(user, postId));
  } catch (e) {
    return handleError(e);
  }
}
