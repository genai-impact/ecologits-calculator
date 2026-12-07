"use client";

import { TriangleAlert } from "lucide-react";
import { useMemo } from "react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { COUNTRY_CODES } from "@/lib/config/countries";
import { TEXT_SCENARIOS } from "@/lib/config/scenarios";
import type { ModelRow } from "@/lib/models/catalog";
import { cn } from "@/lib/utils";

const TASK_LABELS: Record<string, string> = {
  "✍️ Write an email": "Write an email",
  "✍️ Small conversation with a chatbot": "Chat with a chatbot",
  "✍️ Write a 5-page report": "Write a report",
  "✍️ Assist application development": "Write code",
  "✍️ Re-write the Lord Of The Rings trilogy": "Rewrite a trilogy",
};

type RequestPanelProps = {
  rows: ModelRow[];
  scenarioLabel: string;
  outputTokens: number;
  zone: string;
  provider: string;
  model: string;
  warning?: string | null;
  onScenarioChange: (label: string) => void;
  onTokensChange: (tokens: number) => void;
  onSelectionChange: (selection: { provider: string; model: string }) => void;
  onZoneChange: (zone: string) => void;
};

export function RequestPanel({
  rows,
  scenarioLabel,
  outputTokens,
  zone,
  provider,
  model,
  warning,
  onScenarioChange,
  onTokensChange,
  onSelectionChange,
  onZoneChange,
}: RequestPanelProps) {
  const providers = useMemo(
    () => [...new Set(rows.map((row) => row.providerClean))].sort(),
    [rows],
  );

  const selectedRow = rows.find(
    (row) => row.providerClean === provider && row.nameClean === model,
  );
  const knownParameters =
    typeof selectedRow?.totalParameters === "number" && !warning;
  const confidence = knownParameters ? 3 : 1;
  const scenario = TEXT_SCENARIOS.find((item) => item.label === scenarioLabel);
  const sliderMax = Math.max(4000, scenario?.outputTokenCount ?? 0, outputTokens);
  const sliderStep = sliderMax > 4000 ? 50 : 10;
  const selectedValue = `${provider}::${model}`;

  return (
    <aside aria-label="Request settings" className="lg:sticky lg:top-6">
      <div className="rounded-lg border border-line bg-surface p-5">
        <h2 className="text-[0.9375rem] font-semibold text-ink">Your request</h2>

        <fieldset className="mt-5">
          <legend className="mb-2 text-[0.6875rem] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
            Task
          </legend>
          <div className="divide-y divide-line overflow-hidden rounded-md border border-line">
            {TEXT_SCENARIOS.map((item) => {
              const checked = item.outputTokenCount === outputTokens;
              return (
                <label
                  key={item.label}
                  className={cn(
                    "flex cursor-pointer items-center gap-2.5 px-3 py-2 text-[0.875rem] transition-colors has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand",
                    checked
                      ? "font-medium text-ink"
                      : "text-muted-foreground hover:text-ink",
                  )}
                >
                  <input
                    type="radio"
                    name="task"
                    value={item.label}
                    checked={checked}
                    onChange={() => onScenarioChange(item.label)}
                    className="size-3.5 shrink-0 accent-brand"
                  />
                  {TASK_LABELS[item.label] ?? item.label}
                </label>
              );
            })}
          </div>
          <p className="mt-2 text-[0.75rem] leading-snug text-muted-foreground">
            Text tasks for now. Video estimates are available in the{" "}
            <a
              href="https://github.com/mlco2/ecologits"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ink underline underline-offset-2 hover:text-brand-deep"
            >
              Python library
            </a>
            .
          </p>

          <div className="mt-4 flex items-baseline justify-between gap-3">
            <label
              htmlFor="tokens"
              className="text-[0.8125rem] text-muted-foreground"
            >
              Response length
            </label>
            <strong className="text-[0.8125rem] font-semibold text-ink">
              {outputTokens.toLocaleString("en-US")} tokens
            </strong>
          </div>
          <input
            id="tokens"
            type="range"
            min={50}
            max={sliderMax}
            step={sliderStep}
            value={outputTokens}
            onChange={(event) => onTokensChange(Number(event.target.value))}
            className="mt-2.5 w-full"
          />
          <p className="mt-1.5 text-[0.75rem] text-muted-foreground">
            About {Math.round(outputTokens * 0.75).toLocaleString("en-US")}{" "}
            words of output.
          </p>
        </fieldset>

        <div className="mt-6">
          <label
            htmlFor="model"
            className="mb-2 block text-[0.6875rem] font-semibold uppercase tracking-[0.09em] text-muted-foreground"
          >
            Model
          </label>
          <Select
            value={selectedValue === "::" ? undefined : selectedValue}
            onValueChange={(value) => {
              const [nextProvider, nextModel] = value.split("::");
              onSelectionChange({ provider: nextProvider, model: nextModel });
            }}
          >
            <SelectTrigger
              id="model"
              className="h-10 w-full rounded-md border-line bg-bg px-3 text-[0.9375rem] hover:border-muted-foreground"
            >
              <SelectValue placeholder="Select a model" />
            </SelectTrigger>
            <SelectContent>
              {providers.map((name) => (
                <SelectGroup key={name}>
                  <SelectLabel>{name}</SelectLabel>
                  {rows
                    .filter((row) => row.providerClean === name)
                    .map((row) => (
                      <SelectItem
                        key={`${row.provider}::${row.name}`}
                        value={`${row.providerClean}::${row.nameClean}`}
                      >
                        {row.nameClean}
                      </SelectItem>
                    ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>

          <div className="mt-3 flex items-start gap-2.5 text-[0.8125rem] leading-snug text-muted-foreground">
            <span aria-hidden="true" className="mt-0.5 flex shrink-0 gap-[3px]">
              {[1, 2, 3].map((level) => (
                <i
                  key={level}
                  className={cn(
                    "h-3.5 w-[3px] rounded-[1px]",
                    level <= confidence ? "bg-brand" : "bg-line",
                  )}
                />
              ))}
            </span>
            <p>
              <strong className="font-semibold text-ink">
                {knownParameters ? "Higher confidence." : "Lower confidence."}
              </strong>{" "}
              {knownParameters
                ? "Open weights with a known parameter count, so the estimate is tighter."
                : "Architecture not published. Size is inferred from benchmarks and pricing."}
            </p>
          </div>

          {warning && (
            <p className="mt-3 flex gap-2 text-[0.8125rem] leading-snug text-muted-foreground">
              <TriangleAlert
                aria-hidden="true"
                strokeWidth={2}
                className="mt-px size-3.5 shrink-0 text-elec"
              />
              {warning}
            </p>
          )}
        </div>

        <div className="mt-6">
          <label
            htmlFor="mix"
            className="mb-2 block text-[0.6875rem] font-semibold uppercase tracking-[0.09em] text-muted-foreground"
          >
            Data center electricity
          </label>
          <Select value={zone} onValueChange={onZoneChange}>
            <SelectTrigger
              id="mix"
              className="h-10 w-full rounded-md border-line bg-bg px-3 text-[0.9375rem] hover:border-muted-foreground"
            >
              <SelectValue placeholder="Select a location" />
            </SelectTrigger>
            <SelectContent>
              {COUNTRY_CODES.map((country) => (
                <SelectItem key={country.code} value={country.code}>
                  {country.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="mt-2 text-[0.75rem] leading-snug text-muted-foreground">
            Changes the carbon footprint. Providers rarely disclose where
            requests run, so world average is the default.
          </p>
        </div>
      </div>
    </aside>
  );
}
