"use client";
import { useEffect, useRef, useState } from "react";
import { useCurrentUser } from "@/lib/current-user";

// Demo helper — the selected user drives the x-user-id header on every request.
const USERS = [
  { id: "u-alice", name: "Alice", role: "student" },
  { id: "u-bilal", name: "Bilal", role: "student" },
  { id: "u-clara", name: "Clara", role: "student" },
  { id: "u-mod", name: "Morgan", role: "moderator" },
];

export function UserSwitcher() {
  const { userId, setUserId } = useCurrentUser();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = USERS.find((u) => u.id === userId) ?? USERS[0]!;

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-2.5 text-sm shadow-sm transition-colors ${
          open
            ? "border-accent/50 bg-accent/5"
            : "border-border bg-surface hover:border-accent/50 hover:bg-accent/5"
        }`}
      >
        <span className="grid size-6 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-strong text-xs font-semibold text-white">
          {current.name.charAt(0)}
        </span>
        <span className="font-medium">{current.name}</span>
        <svg
          viewBox="0 0 24 24"
          className={`size-3.5 text-muted transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Acting user"
          className="absolute right-0 top-full z-20 mt-2 w-56 overflow-hidden rounded-2xl border border-border bg-surface p-1.5 shadow-xl shadow-accent/5"
        >
          {USERS.map((u) => {
            const selected = u.id === userId;
            return (
              <li key={u.id}>
                <button
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    setUserId(u.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition-colors ${
                    selected ? "bg-accent/10" : "hover:bg-accent/5"
                  }`}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-strong text-xs font-semibold text-white">
                    {u.name.charAt(0)}
                  </span>
                  <span className="flex-1 leading-tight">
                    <span className="block font-medium">{u.name}</span>
                    <span
                      className={`block text-xs capitalize ${
                        u.role === "moderator" ? "text-accent-strong" : "text-muted"
                      }`}
                    >
                      {u.role}
                    </span>
                  </span>
                  {selected && (
                    <svg
                      viewBox="0 0 24 24"
                      className="size-4 text-accent-strong"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="m5 13 4 4L19 7" />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
