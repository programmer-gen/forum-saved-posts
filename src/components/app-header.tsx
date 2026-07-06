"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { UserSwitcher } from "./user-switcher";

export function AppHeader() {
  const t = useTranslations("nav");
  const pathname = usePathname();

  const links = [
    { href: "/", label: t("feed") },
    { href: "/saved", label: t("saved") },
  ];

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-5">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-accent to-accent-strong text-white shadow-sm">
              <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
                <path d="M6 3a2 2 0 0 0-2 2v16l8-4.5 8 4.5V5a2 2 0 0 0-2-2H6z" />
              </svg>
            </span>
            CourseForum
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-3 py-1.5 font-medium transition-colors ${
                  pathname === l.href
                    ? "bg-accent/10 text-accent-strong"
                    : "text-muted hover:bg-accent/5 hover:text-accent-strong"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <UserSwitcher />
      </div>
    </header>
  );
}
