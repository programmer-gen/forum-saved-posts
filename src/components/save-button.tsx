"use client";
import { useTranslations } from "next-intl";

export function SaveButton(props: {
  hasSaved: boolean;
  pending: boolean;
  onToggle: () => void;
}) {
  const t = useTranslations("post");
  return (
    <button
      onClick={props.onToggle}
      disabled={props.pending}
      aria-pressed={props.hasSaved}
      className={`group flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium shadow-sm transition-all active:scale-95 disabled:opacity-50 ${
        props.hasSaved
          ? "border-transparent bg-gradient-to-r from-accent to-accent-strong text-white"
          : "border-border bg-surface text-muted hover:border-accent/50 hover:bg-accent/5 hover:text-accent-strong"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-4 transition-transform group-hover:-translate-y-px"
        fill={props.hasSaved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M6 3a2 2 0 0 0-2 2v16l8-4.5 8 4.5V5a2 2 0 0 0-2-2H6z" />
      </svg>
      {props.hasSaved ? t("unsave") : t("save")}
    </button>
  );
}
