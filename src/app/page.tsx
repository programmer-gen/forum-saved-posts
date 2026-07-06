"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMe } from "@/lib/hooks/use-me";
import { useFeed } from "@/lib/hooks/use-feed";
import { useToggleSave } from "@/lib/hooks/use-toggle-save";
import { PostCard } from "@/components/post-card";
import { PostListSkeleton } from "@/components/post-list-skeleton";
import { Pagination } from "@/components/pagination";

const COURSES = [
  { id: "c-js", title: "Intro to JavaScript" },
  { id: "c-db", title: "Databases 101" },
  { id: "c-react", title: "React Fundamentals" },
  { id: "c-api", title: "Web APIs & Auth" },
];

export default function FeedPage() {
  const t = useTranslations();
  const [courseId, setCourseId] = useState("c-js");
  const [page, setPage] = useState(0);

  const me = useMe();
  const canView = me.data
    ? me.data.role === "moderator" || me.data.enrolledCourseIds.includes(courseId)
    : undefined; // undefined while the profile loads

  // don't fire a request we know will 403 — the server still enforces it regardless
  const feed = useFeed(courseId, page, { enabled: canView === true });
  const toggle = useToggleSave();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">{t("feed.title")}</h1>

      <div className="flex w-fit gap-1 rounded-full border border-border bg-surface p-1 shadow-sm">
        {COURSES.map((c) => {
          const enrolled = me.data
            ? me.data.role === "moderator" || me.data.enrolledCourseIds.includes(c.id)
            : true;
          return (
            <button
              key={c.id}
              onClick={() => {
                setCourseId(c.id);
                setPage(0);
              }}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                c.id === courseId
                  ? "bg-gradient-to-r from-accent to-accent-strong text-white shadow-sm"
                  : enrolled
                    ? "text-muted hover:bg-accent/5 hover:text-accent-strong"
                    : "text-muted/60 hover:bg-accent/5"
              }`}
            >
              {!enrolled && (
                <svg
                  viewBox="0 0 24 24"
                  className="size-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <rect x="4" y="11" width="16" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
              )}
              {c.title}
            </button>
          );
        })}
      </div>

      {(me.isLoading || feed.isLoading) && <PostListSkeleton />}

      {canView === false && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-16 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-accent/10 text-accent-strong">
            <svg
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </span>
          <p className="max-w-sm text-sm text-muted">{t("feed.notEnrolled")}</p>
        </div>
      )}

      {feed.isError && (
        <p className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-600">
          {feed.error.message}
        </p>
      )}

      {canView && feed.data && (
        <>
          <div className="flex flex-col gap-4">
            {feed.data.items.map((p) => (
              <PostCard
                key={p.id}
                title={p.title}
                body={p.body}
                authorName={p.author.name}
                date={p.createdAt}
                savesCount={p.savesCount}
                hasSaved={p.hasSaved}
                pending={toggle.isPending}
                onToggle={() => toggle.mutate({ postId: p.id, save: !p.hasSaved })}
              />
            ))}
          </div>
          <Pagination page={page} hasMore={feed.data.hasMore} onChange={setPage} />
        </>
      )}
    </main>
  );
}
