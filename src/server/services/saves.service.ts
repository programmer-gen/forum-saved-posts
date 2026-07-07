import { db } from "@/db";
import { posts, savedPosts } from "@/db/schema";
import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { decideSave, decideUnsave } from "@/core/save-post";
import { canViewPost, canDeletePost } from "@/core/access";
import { HttpError } from "@/server/auth";
import type { CurrentUser, SavedListResponse } from "@/core/types";
import { randomUUID } from "crypto";

async function getVisiblePost(user: CurrentUser, postId: string) {
  const post = await db.query.posts.findFirst({ where: eq(posts.id, postId) });
  if (!post) throw new HttpError(404, "POST_NOT_FOUND"); // 404 before 403
  if (!canViewPost(user, post)) throw new HttpError(403, "FORBIDDEN");
  return post;
}

export async function savePost(user: CurrentUser, postId: string) {
  await getVisiblePost(user, postId);

  const existing = await db.query.savedPosts.findFirst({
    where: and(eq(savedPosts.userId, user.id), eq(savedPosts.postId, postId)),
  });

  const decision = decideSave(existing ?? null);
  if (decision === "noop") return { saved: true, changed: false };

  // Atomic upsert: handles create, reactivate, AND the concurrent-request race.
  await db
    .insert(savedPosts)
    .values({ id: randomUUID(), userId: user.id, postId, savedAt: new Date(), deletedAt: null })
    .onConflictDoUpdate({
      target: [savedPosts.userId, savedPosts.postId],
      set: { deletedAt: null, savedAt: new Date() },
    });

  return { saved: true, changed: true };
}

export async function unsavePost(user: CurrentUser, postId: string) {
  await getVisiblePost(user, postId);

  const existing = await db.query.savedPosts.findFirst({
    where: and(eq(savedPosts.userId, user.id), eq(savedPosts.postId, postId)),
  });

  if (decideUnsave(existing ?? null) === "noop") return { saved: false, changed: false };

  await db
    .update(savedPosts)
    .set({ deletedAt: new Date() })
    .where(and(eq(savedPosts.userId, user.id), eq(savedPosts.postId, postId)));

  return { saved: false, changed: true };
}

export async function getSavedList(
  user: CurrentUser,
  page: number,
  pageSize: number,
): Promise<SavedListResponse> {
  const rows = await db.query.savedPosts.findMany({
    where: and(eq(savedPosts.userId, user.id), isNull(savedPosts.deletedAt)),
    with: { post: { with: { author: { columns: { id: true, name: true } } } } },
    orderBy: [desc(savedPosts.savedAt)], // most-recently-saved first
    limit: pageSize + 1,
    offset: page * pageSize,
  });

  const hasMore = rows.length > pageSize;
  const pageRows = rows.slice(0, pageSize);

  // active save counts for this page's posts, one grouped query (same shape as the feed)
  const ids = pageRows.map((r) => r.post.id);
  const counts = ids.length
    ? await db
        .select({ postId: savedPosts.postId, count: sql<number>`count(*)::int` })
        .from(savedPosts)
        .where(and(inArray(savedPosts.postId, ids), isNull(savedPosts.deletedAt)))
        .groupBy(savedPosts.postId)
    : [];
  const countMap = new Map(counts.map((c) => [c.postId, c.count]));

  const items = pageRows.map((r) => ({
    id: r.post.id,
    title: r.post.title,
    body: r.post.body,
    author: r.post.author,
    createdAt: r.post.createdAt.toISOString(),
    savedAt: r.savedAt.toISOString(),
    savesCount: countMap.get(r.post.id) ?? 0,
    hasSaved: true as const,
  }));
  return { items, hasMore };
}

export async function deletePost(user: CurrentUser, postId: string) {
  if (!canDeletePost(user)) throw new HttpError(403, "FORBIDDEN");

  const post = await db.query.posts.findFirst({ where: eq(posts.id, postId) });
  if (!post) throw new HttpError(404, "POST_NOT_FOUND");

  // FK ON DELETE CASCADE removes the post's saves (see schema).
  await db.delete(posts).where(eq(posts.id, postId));
  return { deleted: true };
}
