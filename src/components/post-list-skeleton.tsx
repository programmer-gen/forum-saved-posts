export function PostListSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden>
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="animate-pulse rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-full bg-foreground/10" />
            <div className="flex flex-col gap-2">
              <div className="h-3 w-24 rounded bg-foreground/10" />
              <div className="h-2.5 w-32 rounded bg-foreground/10" />
            </div>
          </div>
          <div className="mt-5 h-4 w-1/3 rounded bg-foreground/10" />
          <div className="mt-3 h-3 w-2/3 rounded bg-foreground/10" />
        </div>
      ))}
    </div>
  );
}
