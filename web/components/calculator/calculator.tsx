"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { CompositionSplit } from "@/components/calculator/composition-split";
import { GetStarted } from "@/components/calculator/get-started";
import { ImpactLedger } from "@/components/calculator/impact-ledger";
import {
  type ComparisonRow,
  ModelComparisonList,
} from "@/components/calculator/model-comparison-list";
import { RequestPanel } from "@/components/calculator/request-panel";
import { CompanyForm } from "@/components/company/company-form";
import { defaultSelection } from "@/components/models/model-selector";
import { useCatalog, useEstimation, useEstimations } from "@/lib/api/queries";
import { GLOBAL_STATS } from "@/lib/config/constants";
import { TEXT_SCENARIOS } from "@/lib/config/scenarios";
import { buildEquivalentCards } from "@/lib/impacts/equivalent-cards";
import { formatImpacts, formatNumber } from "@/lib/impacts/format";
import { toImpactInput } from "@/lib/impacts/from-estimation";
import { scaleImpacts } from "@/lib/impacts/ledger";
import { convert } from "@/lib/impacts/units";
import {
  type ModelRow,
  type NumberOrRange,
  getRawModelNames,
} from "@/lib/models/catalog";
import { combineModelWarnings } from "@/lib/models/warnings";
import { cn } from "@/lib/utils";

type Scale = "one" | "you" | "planet";

const SCALES: Array<{ value: Scale; label: string; lead: string; sub: string }> =
  [
    {
      value: "one",
      label: "One request",
      lead: "One request uses",
      sub: "A single request with the settings you chose.",
    },
    {
      value: "you",
      label: "Daily for a year",
      lead: "A request every day for a year uses",
      sub: "365 requests, one per day.",
    },
    {
      value: "planet",
      label: "1% of humanity, daily for a year",
      lead: "If 1% of humanity did this daily for a year, it would use",
      sub: "80 million people × 365 days = 29.2 billion requests.",
    },
  ];

/** Keep the comparison requests from firing on every slider step. */
function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timeout);
  }, [value, delay]);
  return debounced;
}

function maxParameters(value: NumberOrRange): number {
  return typeof value === "number" ? value : value.max;
}

/** One flagship model per provider, plus the current selection. */
function flagshipRows(
  rows: ModelRow[],
  current: { provider: string; model: string },
): ModelRow[] {
  const best = new Map<string, ModelRow>();
  for (const row of rows) {
    const existing = best.get(row.provider);
    if (
      !existing ||
      maxParameters(row.totalParameters) >
        maxParameters(existing.totalParameters)
    ) {
      best.set(row.provider, row);
    }
  }

  const list = [...best.values()];
  const selected = rows.find(
    (row) =>
      row.providerClean === current.provider &&
      row.nameClean === current.model,
  );
  if (
    selected &&
    !list.some(
      (row) =>
        row.provider === selected.provider && row.name === selected.name,
    )
  ) {
    list.push(selected);
  }
  return list.slice(0, 8);
}

function BasicCalculator() {
  const catalog = useCatalog();
  const [scenarioLabel, setScenarioLabel] = useState(
    TEXT_SCENARIOS[0].label,
  );
  const [tokenOverride, setTokenOverride] = useState<number | null>(null);
  const [selection, setSelection] = useState<{
    provider: string;
    model: string;
  } | null>(null);
  const [zone, setZone] = useState("WOR");
  const [scale, setScale] = useState<Scale>("one");

  const scenario =
    TEXT_SCENARIOS.find((candidate) => candidate.label === scenarioLabel) ??
    TEXT_SCENARIOS[0];
  const outputTokens = tokenOverride ?? scenario.outputTokenCount ?? 250;
  const current = selection ?? defaultSelection(catalog.rows);
  const rawNames = getRawModelNames(
    catalog.rows,
    current.provider,
    current.model,
  );

  const payload = rawNames
    ? {
        provider: rawNames[0],
        model_name: rawNames[1],
        output_token_count: outputTokens,
        electricity_mix_zone: zone,
      }
    : null;
  const estimation = useEstimation(payload);

  const impacts = estimation.data?.impacts;
  const errors = impacts?.errors?.map((error) => error.message) ?? [];
  const formatted =
    impacts && errors.length === 0
      ? formatImpacts(toImpactInput(impacts))
      : null;
  const warningText = combineModelWarnings(impacts?.warnings);

  const factor =
    scale === "you"
      ? GLOBAL_STATS.DAYS_IN_YEAR
      : scale === "planet"
        ? GLOBAL_STATS.ONE_PERCENT_WORLD_POPULATION * GLOBAL_STATS.DAYS_IN_YEAR
        : 1;
  const displayImpacts = formatted ? scaleImpacts(formatted, factor) : null;
  const equivalents =
    formatted && displayImpacts
      ? scale === "planet"
        ? buildEquivalentCards(formatted, "at_scale")
        : buildEquivalentCards(displayImpacts, "unit")
      : [];

  const comparisonRows = flagshipRows(catalog.rows, current);
  const comparisonTokens = useDebouncedValue(outputTokens);
  const comparisonResults = useEstimations(
    comparisonRows.map((row) => ({
      provider: row.provider,
      model_name: row.name,
      output_token_count: comparisonTokens,
      electricity_mix_zone: zone,
    })),
  );
  const comparisonItems = comparisonRows.flatMap((row, index) => {
    const data = comparisonResults[index]?.data?.impacts;
    if (!data || data.errors?.length) {
      return [];
    }
    const energy = formatImpacts(toImpactInput(data)).energy;
    return [
      {
        provider: row.providerClean,
        model: row.nameClean,
        name: row.nameClean,
        providerName: row.providerClean,
        value: formatNumber(energy.value),
        unit: energy.unit,
        kwh: convert(energy.value, energy.unit, "kWh"),
      },
    ];
  });
  const maxKwh = Math.max(...comparisonItems.map((item) => item.kwh), 1e-12);
  const comparisonList: ComparisonRow[] = comparisonItems
    .sort((a, b) => b.kwh - a.kwh)
    .map(({ kwh, ...item }) => ({ ...item, ratio: kwh / maxKwh }));

  const activeScale = SCALES.find((item) => item.value === scale) ?? SCALES[0];

  return (
    <div>
      <div className="grid items-start gap-10 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-12">
        <RequestPanel
          rows={catalog.rows}
          scenarioLabel={scenario.label}
          outputTokens={outputTokens}
          zone={zone}
          provider={current.provider}
          model={current.model}
          warning={warningText}
          onScenarioChange={(label) => {
            setScenarioLabel(label);
            setTokenOverride(null);
          }}
          onTokensChange={setTokenOverride}
          onSelectionChange={setSelection}
          onZoneChange={setZone}
        />

        <section aria-label="Results" className="@container">
          <fieldset className="flex flex-wrap gap-x-6">
            <legend className="sr-only">Scale</legend>
            {SCALES.map((item) => {
              const checked = item.value === scale;
              return (
                <label
                  key={item.value}
                  className={cn(
                    "relative cursor-pointer pb-2 pt-1 text-[0.9375rem] font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] has-[:focus-visible]:rounded-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand",
                    checked
                      ? "text-ink after:bg-brand"
                      : "text-muted-foreground hover:text-ink",
                  )}
                >
                  <input
                    type="radio"
                    name="scale"
                    value={item.value}
                    checked={checked}
                    onChange={() => setScale(item.value)}
                    className="sr-only"
                  />
                  {item.label}
                </label>
              );
            })}
          </fieldset>

          <p
            aria-live="polite"
            className="mt-8 text-pretty text-[clamp(1.25rem,2.2vw,1.5rem)] font-bold leading-[1.25] tracking-[-0.015em] text-ink"
          >
            {activeScale.lead}
          </p>
          <p className="mt-1 text-[0.9375rem] text-muted-foreground">
            {activeScale.sub}
          </p>

          <div aria-live="polite">
            {catalog.isLoading && (
              <p className="mt-6 text-sm text-muted-foreground">
                Loading the model catalog…
              </p>
            )}

            {catalog.error && (
              <p role="alert" className="mt-6 text-sm text-destructive">
                The EcoLogits API is unavailable. Try again later.
              </p>
            )}

            {estimation.isLoading && payload && (
              <p className="mt-6 text-sm text-muted-foreground">
                Estimating impacts…
              </p>
            )}

            {estimation.error && (
              <p role="alert" className="mt-6 text-sm text-destructive">
                The EcoLogits API is unavailable. Try again later.
              </p>
            )}

            {errors.length > 0 && (
              <p role="alert" className="mt-6 text-sm text-destructive">
                Unable to calculate impacts: {errors.join("; ")}
              </p>
            )}

            {!rawNames && catalog.rows.length > 0 && (
              <p role="alert" className="mt-6 text-sm text-destructive">
                Selected model not found. Please select a different model.
              </p>
            )}

            {displayImpacts && (
              <>
                <h2 className="mt-8 text-[0.6875rem] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
                  Environmental impacts
                </h2>
                <ImpactLedger
                  impacts={displayImpacts}
                  equivalents={equivalents}
                  scale={scale}
                />
              </>
            )}
          </div>

          <CompositionSplit impacts={impacts} />

          <ModelComparisonList
            rows={comparisonList}
            selected={current}
            onSelect={setSelection}
          />
        </section>
      </div>
    </div>
  );
}

export function Calculator() {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") === "company" ? "company" : "basic";

  return (
    <div>
      {mode === "basic" && (
        <section>
          <h1 className="max-w-[19ch] text-balance text-[clamp(1.875rem,3.6vw,2.75rem)] font-bold leading-[1.06] tracking-[-0.025em] text-ink">
            What does one AI request cost the planet?
          </h1>
          <p className="mt-4 max-w-[54ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
            Pick a task and a model to estimate the electricity, carbon, water
            and metals behind a single generative AI request, then see what
            happens at scale.
          </p>
        </section>
      )}

      <GetStarted />

      {mode === "company" ? <CompanyForm /> : <BasicCalculator />}
    </div>
  );
}
