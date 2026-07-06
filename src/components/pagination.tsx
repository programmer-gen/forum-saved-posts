"use client";
import { useTranslations } from "next-intl";

export function Pagination(props: {
  page: number;
  hasMore: boolean;
  onChange: (page: number) => void;
}) {
  const t = useTranslations("pagination");
  const btn =
    "rounded-full border border-border bg-surface px-4 py-1.5 font-medium shadow-sm transition-colors hover:border-accent/50 hover:bg-accent/5 hover:text-accent-strong disabled:pointer-events-none disabled:opacity-40";
  return (
    <div className="flex items-center justify-between text-sm">
      <button onClick={() => props.onChange(props.page - 1)} disabled={props.page === 0} className={btn}>
        {t("prev")}
      </button>
      <span className="grid size-7 place-items-center rounded-full bg-accent/10 text-xs font-semibold text-accent-strong">
        {props.page + 1}
      </span>
      <button onClick={() => props.onChange(props.page + 1)} disabled={!props.hasMore} className={btn}>
        {t("next")}
      </button>
    </div>
  );
}
