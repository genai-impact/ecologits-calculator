"use client";

import { type ReactNode, useId, useState } from "react";

import { Panel } from "@/components/ui/panel";
import { Segmented } from "@/components/ui/segmented";
import { formatNumber } from "@/lib/impacts/format";
import { cn } from "@/lib/utils";

export type BarRow = {
  key: string;
  label: string;
  sublabel?: string;
  mean: number;
  min: number;
  max: number;
  selected?: boolean;
  /** Bar fill when rows are keyed series rather than one highlighted pick. */
  color?: string;
  onSelect?: () => void;
};

type View = "chart" | "table" | "sources";

const VIEWS = [
  { value: "chart", label: "Chart" },
  { value: "table", label: "Table" },
  { value: "sources", label: "Sources" },
] as const;

function RowLabel({ row }: { row: BarRow }) {
  return (
    <span className="min-w-0">
      <span className="block truncate">{row.label}</span>
      {row.sublabel && (
        <span className="block truncate text-xs font-normal text-muted-foreground">
          {row.sublabel}
        </span>
      )}
    </span>
  );
}

function Chart({ rows, unit }: { rows: BarRow[]; unit: string }) {
  const domain = Math.max(...rows.map((row) => Math.max(row.max, row.mean)));
  const pct = (value: number) => `${Math.min(100, (value / domain) * 100)}%`;

  return (
    <ul className="grid gap-0.5 px-2 py-2 sm:px-3">
      {rows.map((row) => {
        const content = (
          <>
            <RowLabel row={row} />
            <span aria-hidden="true" className="relative h-4">
              <span
                className={cn(
                  "absolute inset-y-0 left-0 rounded-[3px]",
                  row.selected ? "bg-brand" : "bg-bar",
                )}
                style={{ width: pct(row.mean), background: row.color }}
              />
              <span
                className="absolute top-1/2 h-px -translate-y-1/2 bg-ink"
                style={{ left: pct(row.min), width: `calc(${pct(row.max)} - ${pct(row.min)})` }}
              />
              <span
                className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-ink"
                style={{ left: pct(row.min) }}
              />
              <span
                className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-ink"
                style={{ left: pct(row.max) }}
              />
            </span>
            <span className="tabular text-right">
              {formatNumber(row.mean)}
              <span className="sr-only">
                {" "}
                {unit}, range {formatNumber(row.min)} to {formatNumber(row.max)}
              </span>
            </span>
          </>
        );
        const rowClass = cn(
          "grid w-full grid-cols-[minmax(0,9rem)_minmax(0,1fr)_3.5rem] items-center gap-3 rounded-md px-2 py-1.5 text-left text-sm sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)_4rem]",
          row.selected ? "font-bold text-ink" : "text-ink",
        );
        return (
          <li key={row.key}>
            {row.onSelect ? (
              <button
                type="button"
                onClick={row.onSelect}
                aria-pressed={row.selected}
                className={cn(rowClass, "cursor-pointer transition-colors hover:bg-soft")}
              >
                {content}
              </button>
            ) : (
              <div className={rowClass}>{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Table({ rows, unit }: { rows: BarRow[]; unit: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="tabular w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-ink text-left text-xs font-semibold text-muted-foreground">
            <th scope="col" className="px-4 py-2.5 font-semibold sm:px-5">Model</th>
            <th scope="col" className="px-3 py-2.5 text-right font-semibold">Estimate ({unit})</th>
            <th scope="col" className="px-3 py-2.5 text-right font-semibold">Min</th>
            <th scope="col" className="px-4 py-2.5 text-right font-semibold sm:px-5">Max</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.key}
              className={cn("border-b border-line last:border-0", row.selected && "bg-accent-soft font-bold")}
            >
              <th scope="row" className="px-4 py-2 text-left font-normal sm:px-5">
                {row.onSelect ? (
                  <button type="button" onClick={row.onSelect} className="text-left underline-offset-2 hover:underline">
                    <RowLabel row={row} />
                  </button>
                ) : (
                  <RowLabel row={row} />
                )}
              </th>
              <td className="px-3 py-2 text-right">{formatNumber(row.mean)}</td>
              <td className="px-3 py-2 text-right text-muted-foreground">{formatNumber(row.min)}</td>
              <td className="px-4 py-2 text-right text-muted-foreground sm:px-5">{formatNumber(row.max)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type ModelBarsProps = {
  title: ReactNode;
  /** What the bars measure, e.g. "Electricity per request". */
  caption: string;
  unit: string;
  rows: BarRow[];
  sources: ReactNode;
  footer?: ReactNode;
  status?: ReactNode;
  className?: string;
};

/** Chart / Table / Sources panel: the shared way every figure is shown. */
export function ModelBars({
  title,
  caption,
  unit,
  rows,
  sources,
  footer,
  status,
  className,
}: ModelBarsProps) {
  const [view, setView] = useState<View>("chart");
  const id = useId();
  const plottable = rows.length > 0 && rows.some((row) => Math.max(row.max, row.mean) > 0);

  return (
    <Panel
      labelledBy={`${id}-title`}
      title={title}
      className={className}
      actions={
        <Segmented
          name={`${id}-view`}
          legend="View"
          hideLegend
          options={VIEWS}
          value={view}
          onChange={setView}
        />
      }
      footer={footer}
    >
      {view !== "sources" && (
        <p className="px-4 pt-3 text-xs text-muted-foreground sm:px-5">
          {caption} ({unit}).{" "}
          {view === "chart" && "Bars show the estimate, lines the range."}
        </p>
      )}
      <div aria-live="polite">
        {status}
        {!status && !plottable && view !== "sources" && (
          <p className="px-4 py-6 text-sm text-muted-foreground sm:px-5">
            No estimates to show yet.
          </p>
        )}
      </div>
      {!status && plottable && view === "chart" && <Chart rows={rows} unit={unit} />}
      {!status && plottable && view === "table" && (
        <div className="pt-2">
          <Table rows={rows} unit={unit} />
        </div>
      )}
      {view === "sources" && (
        <div className="max-w-[68ch] space-y-3 px-4 py-4 text-sm leading-relaxed text-muted-foreground sm:px-5 [&_a]:font-medium [&_a]:text-ink [&_a]:underline">
          {sources}
        </div>
      )}
    </Panel>
  );
}
