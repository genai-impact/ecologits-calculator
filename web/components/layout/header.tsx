"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { SunMoon } from "lucide-react";

import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Calculator" },
  { href: "/model-comparison", label: "Compare models" },
  { href: "/?mode=company", label: "Company mode" },
  { href: "/methodology", label: "Methodology" },
  { href: "/about", label: "About" },
] as const;

function isActive(pathname: string, href: string, companyMode: boolean | null) {
  const current = pathname.replace(/\/+$/, "") || "/";
  if (current !== "/") return current === href.replace(/\/+$/, "");
  if (companyMode === null) return false;
  return href === (companyMode ? "/?mode=company" : "/");
}

function MainNavigation({
  pathname,
  companyMode,
}: {
  pathname: string;
  companyMode: boolean | null;
}) {
  return (
    <nav
      aria-label="Main"
      className="order-3 flex min-w-0 basis-full items-center gap-x-1 overflow-x-auto [mask-image:linear-gradient(to_right,black_88%,transparent)] sm:order-none sm:basis-0 sm:flex-1 min-[900px]:[mask-image:none]"
    >
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href, companyMode);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "whitespace-nowrap border-b-2 border-transparent px-2.5 py-2 text-[0.9375rem] font-medium text-muted-foreground transition-colors hover:text-ink",
              active && "border-brand font-semibold text-ink",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function ActiveMainNavigation({ pathname }: { pathname: string }) {
  const searchParams = useSearchParams();
  return (
    <MainNavigation
      pathname={pathname}
      companyMode={searchParams.get("mode") === "company"}
    />
  );
}

export function Header() {
  const pathname = usePathname();

  function toggleTheme() {
    const next =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("ecologits-theme", next);
    } catch {
      // Theme still changes for this page view when storage is unavailable.
    }
  }

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-8 gap-y-2 px-5 py-3 sm:px-10">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-[1.0625rem] font-bold tracking-tight text-ink"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="size-5 text-brand"
          >
            <path
              d="M4 20C4 11 10 5 20 4c-1 10-7 16-16 16z"
              fill="currentColor"
              fillOpacity=".18"
            />
            <path d="M4 20 13 11" />
          </svg>
          EcoLogits
        </Link>

        <Suspense
          fallback={<MainNavigation pathname={pathname} companyMode={null} />}
        >
          <ActiveMainNavigation pathname={pathname} />
        </Suspense>

        <a
          href="https://github.com/mlco2/ecologits"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden h-9 shrink-0 items-center whitespace-nowrap rounded-md border border-line px-3.5 text-sm font-semibold text-ink transition-colors hover:border-ink xl:inline-flex"
        >
          Use the Python library
        </a>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle light and dark mode"
          title="Toggle light and dark mode"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-line text-ink transition-colors hover:bg-soft"
        >
          <SunMoon aria-hidden="true" className="size-4" />
        </button>
      </div>
      <div className="border-t border-line bg-soft px-5 py-1.5 text-center text-[0.8125rem] text-muted-foreground">
        <strong className="font-semibold text-ink">
          EcoLogits now supports AI-generated videos 🎬 in its Python library.
        </strong>{" "}
        <a
          className="font-medium text-ink underline underline-offset-2 hover:text-brand-deep"
          href="https://ecologits.ai/latest/blog/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Read our blog post.
        </a>
      </div>
    </header>
  );
}
