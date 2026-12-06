"use client";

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
    <aside
      aria-label="Request settings"
      className="rounded-[18px] border border-line bg-surface p-6 lg:sticky lg:top-6"
    >
      <h2 className="mb-5 text-base font-bold text-ink">Your request</h2>

      <fieldset>
        <legend className="mb-2.5 block text-sm font-semibold text-ink">
          Task
        </legend>
        <div className="flex flex-wrap gap-2">
          {TEXT_SCENARIOS.map((item) => {
            const checked = item.outputTokenCount === outputTokens;
            return (
              <label
                key={item.label}
                className={cn(
                  "cursor-pointer rounded-full border border-line bg-surface px-3 py-1.5 text-sm transition-colors hover:border-muted-foreground",
                  checked && "border-ink bg-ink text-surface",
                )}
              >
                <input
                  type="radio"
                  name="task"
                  value={item.label}
                  checked={checked}
                  onChange={() => onScenarioChange(item.label)}
                  className="sr-only"
                />
                {TASK_LABELS[item.label] ?? item.label}
              </label>
            );
          })}
        </div>

        <div className="mt-4 flex items-baseline justify-between text-[0.8125rem] text-muted-foreground">
          <label htmlFor="tokens">Response length</label>
          <strong className="font-semibold tabular-nums text-ink">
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
          className="mt-2 w-full"
        />
        <p className="mt-2 text-[0.8125rem] text-muted-foreground">
          About {Math.round(outputTokens * 0.75).toLocaleString("en-US")} words
          of output.
        </p>
      </fieldset>

      <div className="mt-6">
        <label
          htmlFor="model"
          className="mb-2.5 block text-sm font-semibold text-ink"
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
            className="h-11 w-full rounded-[10px] border-line bg-bg px-3 text-[0.9375rem]"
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

        <div className="mt-3 flex gap-3 rounded-[10px] bg-soft p-3 text-[0.8125rem] text-muted-foreground">
          <div aria-hidden="true" className="flex shrink-0 gap-[3px] pt-1">
            {[1, 2, 3].map((level) => (
              <i
                key={level}
                className={cn(
                  "h-3.5 w-[5px] rounded-sm",
                  level <= confidence ? "bg-brand" : "bg-line",
                )}
              />
            ))}
          </div>
          <div>
            <strong className="mb-0.5 block font-semibold text-ink">
              {knownParameters ? "Higher confidence" : "Lower confidence"}
            </strong>
            {knownParameters
              ? "Open weights with a known parameter count, so the estimate is tighter."
              : "Architecture not published. Size is inferred from benchmarks and pricing."}
          </div>
        </div>

        {warning && (
          <p className="mt-3 text-[0.8125rem] text-muted-foreground">
            ⚠️ {warning}
          </p>
        )}
      </div>

      <div className="mt-6">
        <label
          htmlFor="mix"
          className="mb-2.5 block text-sm font-semibold text-ink"
        >
          Data center electricity
        </label>
        <Select value={zone} onValueChange={onZoneChange}>
          <SelectTrigger
            id="mix"
            className="h-11 w-full rounded-[10px] border-line bg-bg px-3 text-[0.9375rem]"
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
        <p className="mt-2 text-[0.8125rem] text-muted-foreground">
          Changes the carbon footprint. Providers rarely disclose where requests
          run, so world average is the default.
        </p>
      </div>
    </aside>
  );
}
