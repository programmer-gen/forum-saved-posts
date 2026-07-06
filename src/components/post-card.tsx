"use client";
import { useLocale, useTranslations } from "next-intl";
import { SaveButton } from "./save-button";

// Presentation only — receives a fully-shaped post + callbacks, no fetching.
export function PostCard(props: {
  title: string;
  body: string;
  authorName: string;
  date?: string; // ISO — createdAt on the feed, savedAt on the saved list
  savesCount?: number;
  hasSaved: boolean;
  pending: boolean;
  onToggle: () => void;
}) {
  const t = useTranslations("post");
  const locale = useLocale();
  const date = props.date
    ? new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(
        new Date(props.date),
      )
    : null;

  return (
    <article className="group rounded-2xl border border-border bg-surface p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent/25 to-accent/10 font-semibold text-accent">
            {props.authorName.charAt(0)}
          </span>
          <div className="leading-tight">
            <p className="text-sm font-medium">{props.authorName}</p>
            {date && <p className="text-xs text-muted">{date}</p>}
          </div>
        </div>
        <SaveButton hasSaved={props.hasSaved} pending={props.pending} onToggle={props.onToggle} />
      </div>

      <h2 className="mt-4 font-semibold tracking-tight">{props.title}</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">{props.body}</p>

      {props.savesCount !== undefined && (
        <p className="mt-4 flex items-center gap-1.5 border-t border-border pt-3 text-xs text-muted">
          <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
            <path d="M6 3a2 2 0 0 0-2 2v16l8-4.5 8 4.5V5a2 2 0 0 0-2-2H6z" />
          </svg>
          {t("savesCount", { count: props.savesCount })}
        </p>
      )}
    </article>
  );
}
