"use client";

import { cn } from "@/lib/utils";

type SegmentedProps<T extends string> = {
  name: string;
  legend: string;
  /** Keep the legend for assistive tech only. */
  hideLegend?: boolean;
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  /** "tabs" draws underline tabs for scale-like choices inside a panel. */
  variant?: "pills" | "tabs";
  className?: string;
};

/** A row of mutually exclusive choices, drawn as a segmented control. */
export function Segmented<T extends string>({
  name,
  legend,
  hideLegend = false,
  options,
  value,
  onChange,
  variant = "pills",
  className,
}: SegmentedProps<T>) {
  const tabs = variant === "tabs";
  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend
        className={cn(
          "mb-1.5 text-xs font-semibold text-muted-foreground",
          hideLegend && "sr-only",
        )}
      >
        {legend}
      </legend>
      <div className={cn("inline-flex max-w-full overflow-x-auto", tabs ? "gap-4" : "gap-0.5 rounded-lg border border-line bg-surface p-0.5")}>
        {options.map((option) => {
          const checked = option.value === value;
          return (
            <label
              key={option.value}
              className={cn(
                "cursor-pointer whitespace-nowrap text-[0.8125rem] font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-brand sm:text-sm",
                tabs
                  ? cn(
                      "rounded-sm py-1.5",
                      checked
                        ? "text-ink shadow-[inset_0_-2px_0_var(--shell)]"
                        : "text-muted-foreground hover:text-ink",
                    )
                  : cn(
                      "rounded-md px-2.5 py-1.5 sm:px-3",
                      checked
                        ? "bg-shell text-white"
                        : "text-muted-foreground hover:bg-soft hover:text-ink",
                    ),
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
