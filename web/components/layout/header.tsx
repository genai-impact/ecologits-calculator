"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, SunMoon } from "lucide-react";

import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Calculator" },
  { href: "/model-comparison", label: "Compare models" },
  { href: "/methodology", label: "Methodology" },
  { href: "/about", label: "About" },
] as const;

function isActive(pathname: string, href: string) {
  const current = pathname.replace(/\/+$/, "") || "/";
  return current === (href.replace(/\/+$/, "") || "/");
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
    <header className="bg-shell text-white">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-8 gap-y-1 px-5 sm:px-6">
        <Link
          href="/"
          className="flex h-14 shrink-0 items-center gap-2 text-[1.0625rem] font-extrabold tracking-tight"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="size-5 text-[#8fd3a8]"
          >
            <path
              d="M4 20C4 11 10 5 20 4c-1 10-7 16-16 16z"
              fill="currentColor"
              fillOpacity=".22"
            />
            <path d="M4 20 13 11" />
          </svg>
          EcoLogits Calculator
        </Link>

        <nav
          aria-label="Main"
          className="order-3 -mx-2 flex min-w-0 basis-full items-center overflow-x-auto [mask-image:linear-gradient(to_right,black_90%,transparent)] sm:order-none sm:mx-0 sm:basis-0 sm:flex-1 sm:[mask-image:none]"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-12 items-center whitespace-nowrap px-2 text-sm font-medium sm:text-[0.9375rem] text-shell-ink transition-colors hover:text-white sm:h-14 sm:px-3",
                  active &&
                    "text-white shadow-[inset_0_-3px_0_#7cc495] hover:text-white",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:ml-0">
          <a
            href="https://github.com/mlco2/ecologits"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-9 items-center gap-1 whitespace-nowrap rounded-md border border-white/30 px-3 text-sm font-semibold transition-colors hover:border-white hover:bg-white/10 md:inline-flex"
          >
            Python library
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </a>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light and dark mode"
            title="Toggle light and dark mode"
            className="inline-flex size-9 items-center justify-center rounded-md border border-white/30 transition-colors hover:border-white hover:bg-white/10"
          >
            <SunMoon aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
      <p className="bg-shell-deep px-5 py-1.5 text-center text-[0.8125rem] text-shell-ink">
        EcoLogits now supports AI-generated videos in its Python library.{" "}
        <a
          className="font-medium text-white underline hover:text-[#8fd3a8]"
          href="https://ecologits.ai/latest/blog/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Read the blog post
        </a>
      </p>
    </header>
  );
}
