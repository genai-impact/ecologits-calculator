"use client";

import Link from "next/link";

import { cn } from "@/lib/utils";

export type CalculatorMode = "basic" | "company";

const MODES: Array<{ value: CalculatorMode; label: string; href: string }> = [
  { value: "basic", label: "Calculator", href: "/" },
  { value: "company", label: "Company mode", href: "/?mode=company" },
];

export function ModeSwitch({ mode }: { mode: CalculatorMode }) {
  return (
    <nav
      aria-label="Calculator mode"
      className="inline-flex w-fit rounded-full border border-border bg-surface p-1"
    >
      {MODES.map((item) => (
        <Link
          key={item.value}
          href={item.href}
          aria-current={mode === item.value ? "page" : undefined}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
            mode === item.value
              ? "bg-brand text-white"
              : "text-muted-foreground hover:text-forest",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
