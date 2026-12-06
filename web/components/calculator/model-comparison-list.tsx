"use client";

import { cn } from "@/lib/utils";

export type ComparisonRow = {
  provider: string;
  model: string;
  name: string;
  providerName: string;
  value: string;
  unit: string;
  ratio: number;
};

type ModelComparisonListProps = {
  rows: ComparisonRow[];
  selected: { provider: string; model: string };
  onSelect: (selection: { provider: string; model: string }) => void;
};

export function ModelComparisonList({
  rows,
  selected,
  onSelect,
}: ModelComparisonListProps) {
  if (rows.length === 0) {
    return null;
  }

  return (
    <section className="mt-16">
      <h2 className="mb-1.5 text-xl font-bold tracking-tight text-ink">
        Same request, other models
      </h2>
      <p className="mb-6 max-w-[60ch] text-[0.9375rem] text-muted-foreground">
        Electricity for this task across models. Select one to switch.
      </p>

      <div className="grid gap-1">
        {rows.map((row) => {
          const pressed =
            row.provider === selected.provider && row.model === selected.model;
          return (
            <button
              key={`${row.provider}::${row.model}`}
              type="button"
              aria-pressed={pressed}
              onClick={() =>
                onSelect({ provider: row.provider, model: row.model })
              }
              className={cn(
                "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 rounded-[10px] px-3 py-2.5 text-left transition-colors hover:bg-soft md:grid-cols-[200px_minmax(0,1fr)_96px] md:gap-5",
                pressed && "bg-accent-soft",
              )}
            >
              <span className="min-w-0">
                <b className="block truncate text-[0.9375rem] font-semibold text-ink">
                  {row.name}
                </b>
                <span className="block text-[0.8125rem] text-muted-foreground">
                  {row.providerName}
                </span>
              </span>
              <span
                className={cn(
                  "order-3 col-span-2 h-2 rounded bg-soft md:order-none md:col-span-1",
                  pressed && "bg-accent-soft",
                )}
              >
                <span
                  className={cn(
                    "block h-full rounded transition-[width]",
                    pressed ? "bg-brand" : "bg-muted-foreground",
                  )}
                  style={{ width: `${Math.max(1.5, row.ratio * 100)}%` }}
                />
              </span>
              <span className="text-right text-sm font-semibold tabular-nums text-ink">
                {row.value} {row.unit}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
