import { db } from "@/db";
import { posts, savedPosts } from "@/db/schema";
import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import type { FeedResponse } from "@/core/types";

// Three constant queries per request regardless of page size
// (posts page → grouped counts → user's saves), all keyed by inArray
// on the page's post IDs. No N+1.
export async function getFeed(opts: {
  courseId: string;
  userId: string;
  page: number;
  pageSize: number;
}): Promise<FeedResponse> {
  const { courseId, userId, page, pageSize } = opts;

  // 1) the page of posts, newest first, author joined
  const pagePosts = await db.query.posts.findMany({
    where: eq(posts.courseId, courseId),
    with: { author: { columns: { id: true, name: true } } },
    orderBy: [desc(posts.createdAt)],
    limit: pageSize + 1, // fetch one extra → cheap hasMore flag
    offset: page * pageSize,
  });

  const hasMore = pagePosts.length > pageSize;
  const items = pagePosts.slice(0, pageSize);
  const ids = items.map((p) => p.id);
  if (ids.length === 0) return { items: [], hasMore: false };

  // 2) active save counts for these posts, one grouped query
  // (::int — pg returns count(*) as bigint, which node-postgres would give us as a string)
  const counts = await db
    .select({ postId: savedPosts.postId, count: sql<number>`count(*)::int` })
    .from(savedPosts)
    .where(and(inArray(savedPosts.postId, ids), isNull(savedPosts.deletedAt)))
    .groupBy(savedPosts.postId);

  // 3) which of these the current user has actively saved, one query
  const mine = await db
    .select({ postId: savedPosts.postId })
    .from(savedPosts)
    .where(
      and(
        inArray(savedPosts.postId, ids),
        eq(savedPosts.userId, userId),
        isNull(savedPosts.deletedAt),
      ),
    );

  const countMap = new Map(counts.map((c) => [c.postId, c.count]));
  const mineSet = new Set(mine.map((m) => m.postId));

  return {
    items: items.map((p) => ({
      id: p.id,
      title: p.title,
      body: p.body,
      author: p.author,
      createdAt: p.createdAt.toISOString(),
      savesCount: countMap.get(p.id) ?? 0,
      hasSaved: mineSet.has(p.id),
    })),
    hasMore,
  };
}
