"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useSavedPosts } from "@/lib/hooks/use-saved-posts";
import { useToggleSave } from "@/lib/hooks/use-toggle-save";
import { PostCard } from "@/components/post-card";
import { PostListSkeleton } from "@/components/post-list-skeleton";
import { Pagination } from "@/components/pagination";

export default function SavedPage() {
  const t = useTranslations();
  const [page, setPage] = useState(0);
  const saved = useSavedPosts(page);
  const toggle = useToggleSave();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">{t("saved.title")}</h1>

      {saved.isLoading && <PostListSkeleton />}

      {saved.data && saved.data.items.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-20 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-accent/10 text-accent">
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
              <path d="M6 3a2 2 0 0 0-2 2v16l8-4.5 8 4.5V5a2 2 0 0 0-2-2H6z" />
            </svg>
          </span>
          <p className="max-w-xs text-sm text-muted">{t("saved.empty")}</p>
        </div>
      )}

      {saved.data && saved.data.items.length > 0 && (
        <>
          <div className="flex flex-col gap-4">
            {saved.data.items.map((p) => (
              <PostCard
                key={p.id}
                title={p.title}
                body={p.body}
                authorName={p.author.name}
                date={p.savedAt}
                savesCount={p.savesCount}
                hasSaved
                pending={toggle.isPending}
                onToggle={() => toggle.mutate({ postId: p.id, save: false })}
              />
            ))}
          </div>
          <Pagination page={page} hasMore={saved.data.hasMore} onChange={setPage} />
        </>
      )}
    </main>
  );
}
