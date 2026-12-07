"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { ExpertNotice } from "@/components/calculator/expert-notice";
import { GetStarted } from "@/components/calculator/get-started";
import { ImpactLedger } from "@/components/calculator/impact-ledger";
import {
  ApiSource,
  StatusLine,
  compositionOf,
} from "@/components/calculator/shared";
import { TaskSelect } from "@/components/calculator/scenario-select";
import { ZoneSelect } from "@/components/calculator/zone-select";
import { type BarRow, ModelBars } from "@/components/charts/model-bars";
import { CompanyForm } from "@/components/company/company-form";
import {
  ModelSelect,
  defaultSelection,
} from "@/components/models/model-selector";
import { CONTROL_CLASS, Field, Panel } from "@/components/ui/panel";
import { Segmented } from "@/components/ui/segmented";
import { useCatalog, useEstimation, useEstimations } from "@/lib/api/queries";
import { mappingRows, splitProviderModel } from "@/lib/comparison/duel";
import { GLOBAL_STATS } from "@/lib/config/constants";
import { TEXT_SCENARIOS } from "@/lib/config/scenarios";
import { buildEquivalentCards } from "@/lib/impacts/equivalent-cards";
import { type FormattedImpacts, formatImpacts } from "@/lib/impacts/format";
import { toImpactInput } from "@/lib/impacts/from-estimation";
import { scaleImpacts } from "@/lib/impacts/ledger";
import {
  type ModelRow,
  type NumberOrRange,
  getRawModelNames,
} from "@/lib/models/catalog";
import { combineModelWarnings } from "@/lib/models/warnings";
import { cn } from "@/lib/utils";

type Scale = "one" | "you" | "planet";

const SCALES = [
  {
    value: "one",
    label: "One request",
    sub: "One request with the settings above.",
  },
  {
    value: "you",
    label: "Daily for a year",
    sub: "One request a day for a year: 365 requests.",
  },
  {
    value: "planet",
    label: "1% of humanity",
    sub: "80 million people, one request a day for a year: 29.2 billion requests.",
  },
] as const satisfies ReadonlyArray<{ value: Scale; label: string; sub: string }>;

type Mode = "basic" | "company";

const MODES = [
  { value: "basic", label: "Individual" },
  { value: "company", label: "Company" },
] as const;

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

/**
 * The closest-sized model of each provider, plus the current selection.
 *
 * Peers of a similar size keep the bars readable on a linear axis; the
 * largest model of each provider can be an order of magnitude apart.
 */
function peerRows(
  rows: ModelRow[],
  current: { provider: string; model: string },
): ModelRow[] {
  const selected = rows.find(
    (row) =>
      row.providerClean === current.provider &&
      row.nameClean === current.model,
  );
  const target = selected ? maxParameters(selected.totalParameters) : 0;
  const distance = (row: ModelRow) =>
    target > 0
      ? Math.abs(Math.log(Math.max(maxParameters(row.totalParameters), 1e-9) / target))
      : -maxParameters(row.totalParameters);

  const best = new Map<string, ModelRow>();
  for (const row of rows) {
    if (selected && row.provider === selected.provider) {
      continue;
    }
    const existing = best.get(row.provider);
    if (!existing || distance(row) < distance(existing)) {
      best.set(row.provider, row);
    }
  }

  const list = [...best.values()]
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, 6);
  return selected ? [selected, ...list] : list;
}

function BasicCalculator() {
  const catalog = useCatalog();
  const [scenarioLabel, setScenarioLabel] = useState(TEXT_SCENARIOS[0].label);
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
  const sliderMax = Math.max(4000, scenario.outputTokenCount ?? 0, outputTokens);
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

  const selectedRow = catalog.rows.find(
    (row) =>
      row.providerClean === current.provider && row.nameClean === current.model,
  );
  const knownParameters =
    typeof selectedRow?.totalParameters === "number" && !warningText;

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

  const comparisonRows = peerRows(catalog.rows, current);
  const comparisonTokens = useDebouncedValue(outputTokens);
  const comparisonResults = useEstimations(
    comparisonRows.map((row) => ({
      provider: row.provider,
      model_name: row.name,
      output_token_count: comparisonTokens,
      electricity_mix_zone: zone,
    })),
  );
  const comparisonEntries = comparisonRows.flatMap((row, index) => {
    const data = comparisonResults[index]?.data?.impacts;
    if (!data || data.errors?.length) {
      return [];
    }
    return [
      {
        label: `${row.providerClean} — ${row.nameClean}`,
        impacts: formatImpacts(toImpactInput(data)) as FormattedImpacts,
      },
    ];
  });
  const mapped = mappingRows(comparisonEntries, "Electricity");
  const bars: BarRow[] = (mapped?.rows ?? [])
    .slice()
    .reverse()
    .map((row) => {
      const { provider, model } = splitProviderModel(row.label);
      return {
        key: row.label,
        label: model,
        sublabel: provider,
        mean: row.mean,
        min: row.min,
        max: row.max,
        selected: provider === current.provider && model === current.model,
        onSelect: () => setSelection({ provider, model }),
      };
    });
  const comparisonLoading =
    bars.length === 0 && comparisonResults.some((result) => result.isLoading);

  const activeScale = SCALES.find((item) => item.value === scale) ?? SCALES[0];

  let impactStatus: React.ReactNode = null;
  if (catalog.isLoading) {
    impactStatus = <StatusLine>Loading the model catalog…</StatusLine>;
  } else if (catalog.error || estimation.error) {
    impactStatus = (
      <StatusLine error>
        The EcoLogits API is unavailable. Try again in a few minutes.
      </StatusLine>
    );
  } else if (!rawNames && catalog.rows.length > 0) {
    impactStatus = (
      <StatusLine error>
        This model is no longer in the catalog. Pick another model above.
      </StatusLine>
    );
  } else if (errors.length > 0) {
    impactStatus = (
      <StatusLine error>
        The API could not estimate this request: {errors.join("; ")}
      </StatusLine>
    );
  } else if (estimation.isLoading || !displayImpacts) {
    impactStatus = <StatusLine>Estimating impacts…</StatusLine>;
  }

  return (
    <>
      <div className="mt-4 rounded-xl border border-line bg-surface px-4 py-3.5 sm:px-5">
        <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-[1.1fr_1.3fr_1fr_1.2fr]">
          <Field htmlFor="task" label="Task">
            <TaskSelect
              id="task"
              value={scenario.label}
              onChange={(label) => {
                setScenarioLabel(label);
                setTokenOverride(null);
              }}
              className={CONTROL_CLASS}
            />
          </Field>
          <Field htmlFor="model" label="Model">
            <ModelSelect
              id="model"
              rows={catalog.rows}
              provider={current.provider}
              model={current.model}
              onChange={setSelection}
              className={CONTROL_CLASS}
            />
          </Field>
          <Field htmlFor="mix" label="Data center electricity">
            <ZoneSelect
              id="mix"
              value={zone}
              onChange={setZone}
              className={CONTROL_CLASS}
            />
          </Field>
          <Field
            htmlFor="tokens"
            label={
              <span className="tabular">
                Response length · {outputTokens.toLocaleString("en-US")} tokens
                (~{Math.round(outputTokens * 0.75).toLocaleString("en-US")} words)
              </span>
            }
          >
            <input
              id="tokens"
              type="range"
              min={50}
              max={sliderMax}
              step={sliderMax > 4000 ? 50 : 10}
              value={outputTokens}
              onChange={(event) => setTokenOverride(Number(event.target.value))}
              className="mt-3 w-full"
            />
          </Field>
        </div>
        <p className="mt-3 flex items-start gap-2 border-t border-line pt-2.5 text-xs leading-snug text-muted-foreground">
          <span aria-hidden="true" className="mt-0.5 flex gap-[3px]">
            {[1, 2, 3].map((level) => (
              <i
                key={level}
                className={cn(
                  "h-3 w-[3px] rounded-[1px]",
                  level <= (knownParameters ? 3 : 1) ? "bg-brand" : "bg-line",
                )}
              />
            ))}
          </span>
          <span>
            <b className="font-semibold text-ink">
              {knownParameters ? "Higher confidence:" : "Lower confidence:"}
            </b>{" "}
            {warningText ??
              (knownParameters
                ? "open weights with a known parameter count."
                : "architecture not published, size inferred from public signals.")}
          </span>
        </p>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel
          labelledBy="impacts-title"
          title="Estimated impacts"
          actions={
            <Segmented
              name="scale"
              legend="Scale"
              hideLegend
              variant="tabs"
              options={SCALES}
              value={scale}
              onChange={setScale}
            />
          }
          footer={<ApiSource />}
        >
          <p className="px-4 pt-3 text-xs text-muted-foreground sm:px-5">
            {activeScale.sub}
          </p>
          <div aria-live="polite">
            {impactStatus}
            {!impactStatus && displayImpacts && (
              <ImpactLedger
                impacts={displayImpacts}
                equivalents={equivalents}
                composition={compositionOf(impacts)}
              />
            )}
          </div>
        </Panel>

        <ModelBars
          title="Same request, other models"
          caption="Electricity for one request, models of a similar size"
          unit={mapped?.unit ?? "Wh"}
          rows={bars}
          status={
            comparisonLoading ? <StatusLine>Estimating impacts…</StatusLine> : null
          }
          footer={<>Select a model to make it yours · <ApiSource /></>}
          sources={
            <>
              <p>
                Every bar is an EcoLogits API estimate for the same task,
                response length and data center electricity as your request.
                The list holds the model you picked and, for up to six other
                providers, their model closest to it in parameter count.
              </p>
              <p>
                Ranges are wider for models whose architecture is not published,
                because their size is inferred from benchmarks and pricing.
              </p>
              <p>
                Read the <Link href="/methodology">methodology</Link> or the{" "}
                <a
                  href="https://ecologits.ai/latest/methodology/llm_inference/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  full EcoLogits LLM inference documentation
                </a>
                .
              </p>
            </>
          }
        />
      </div>
    </>
  );
}

export function Calculator() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const mode: Mode = searchParams.get("mode") === "company" ? "company" : "basic";
  const [expert, setExpert] = useState(false);

  function changeMode(next: Mode) {
    router.replace(next === "company" ? `${pathname}?mode=company` : pathname, {
      scroll: false,
    });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <h1 className="text-[1.375rem] font-extrabold tracking-[-0.01em] text-ink">
          Calculator
        </h1>
        <Segmented
          name="mode"
          legend="Calculator mode"
          hideLegend
          options={MODES}
          value={mode}
          onChange={changeMode}
        />
        <button
          type="button"
          role="switch"
          aria-checked={expert}
          onClick={() => setExpert((value) => !value)}
          className="group ml-auto flex items-center gap-2.5 rounded-md py-1 text-sm font-semibold text-ink"
        >
          <span
            aria-hidden="true"
            className={cn(
              "relative h-5 w-9 rounded-full transition-colors",
              expert ? "bg-shell" : "bg-line group-hover:bg-muted-foreground/40",
            )}
          >
            <span
              className={cn(
                "absolute top-[3px] size-3.5 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.25)] transition-[left]",
                expert ? "left-[19px]" : "left-[3px]",
              )}
            />
          </span>
          Expert mode
          <span className="rounded bg-accent-soft px-1.5 py-0.5 text-[0.6875rem] font-bold uppercase tracking-[0.06em] text-brand-deep">
            Coming soon
          </span>
        </button>
      </div>

      <GetStarted />

      {expert && <ExpertNotice />}

      {mode === "company" ? <CompanyForm /> : <BasicCalculator />}
    </div>
  );
}
