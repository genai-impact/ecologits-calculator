"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SunMoon } from "lucide-react";

import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Calculator" },
  { href: "/model-comparison", label: "Compare models" },
  { href: "/?mode=company", label: "For companies" },
  { href: "/expert-company", label: "Expert company" },
  { href: "/methodology", label: "Methodology" },
  { href: "/about", label: "About" },
] as const;

function isActive(pathname: string, href: string) {
  const current = pathname.replace(/\/+$/, "") || "/";
  return current === href;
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
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-10 gap-y-3 px-5 py-4 sm:px-10">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-ink"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="size-6 text-brand"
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

        <nav
          aria-label="Main"
          className="order-3 flex basis-full gap-1 overflow-x-auto sm:order-none sm:flex-1 sm:basis-auto"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(pathname, item.href) ? "page" : undefined}
              className={cn(
                "whitespace-nowrap rounded-lg px-3 py-2 text-[0.9375rem] font-medium text-muted-foreground transition-colors hover:bg-soft hover:text-ink",
                isActive(pathname, item.href) && "bg-soft text-ink",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <a
          href="https://github.com/mlco2/ecologits"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden whitespace-nowrap rounded-full border border-line px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-ink sm:inline-flex"
        >
          Use the Python library
        </a>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle light and dark mode"
          title="Toggle light and dark mode"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-soft"
        >
          <SunMoon aria-hidden="true" className="size-[18px]" />
        </button>
      </div>
      <div className="border-t border-line bg-soft px-5 py-2 text-center text-sm text-ink">
        <strong>Discover EcoLogits.</strong>{" "}
        <a className="font-semibold underline underline-offset-2" href="https://ecologits.ai/blog/" target="_blank" rel="noopener noreferrer">
          Read the latest project news
        </a>
      </div>
    </header>
  );
}
