"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { ImpactLedger } from "@/components/calculator/impact-ledger";
import { TaskSelect, taskLabel } from "@/components/calculator/scenario-select";
import {
  ApiSource,
  StatusLine,
  compositionOf,
} from "@/components/calculator/shared";
import { type BarRow, ModelBars } from "@/components/charts/model-bars";
import { ModelSelect } from "@/components/models/model-selector";
import { CONTROL_CLASS, Field, Panel } from "@/components/ui/panel";
import { Segmented } from "@/components/ui/segmented";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { EstimationImpacts } from "@/lib/api/client";
import { useCatalog, useEstimation, useEstimations } from "@/lib/api/queries";
import {
  DUEL_IMPACTS,
  type DuelImpact,
  duelSummary,
  harmonize,
  impactValues,
  mappingRows,
  splitProviderModel,
} from "@/lib/comparison/duel";
import { TEXT_SCENARIOS } from "@/lib/config/scenarios";
import { buildEquivalentCards } from "@/lib/impacts/equivalent-cards";
import { type FormattedImpacts, formatImpacts } from "@/lib/impacts/format";
import { toImpactInput } from "@/lib/impacts/from-estimation";
import { type ModelRow, getRawModelNames } from "@/lib/models/catalog";

const MAX_MODELS = 4;

const DEFAULT_MAPPING_MODELS: Array<[string, string]> = [
  ["anthropic", "claude-fable-5-2"],
  ["openai", "gpt-6.2-astra"],
  ["google_genai", "gemini-4-argon"],
  ["mistralai", "zai-glm-5-3"],
];

const DEFAULT_DUEL_MODELS: Array<[string, string]> = [
  ["anthropic", "claude-fable-5-2"],
  ["google_genai", "gemini-4-argon"],
];

const MODES = [
  { value: "duel", label: "1 vs 1" },
  { value: "mapping", label: "Model mapping" },
] as const;

const IMPACTS = Object.keys(DUEL_IMPACTS) as DuelImpact[];

const SIDE_COLORS = { a: "var(--brand)", b: "var(--c-carbon)" } as const;

type Selection = { provider: string; model: string };
type Result = { data?: { impacts: EstimationImpacts }; isLoading: boolean; error: unknown };

function cleanSelection(rows: ModelRow[], key: [string, string], fallback: number): Selection {
  const row =
    rows.find((candidate) => candidate.provider === key[0] && candidate.name === key[1]) ??
    rows[Math.min(fallback, rows.length - 1)];
  return row ? { provider: row.providerClean, model: row.nameClean } : { provider: "", model: "" };
}

function labelOf(selection: Selection): string {
  return `${selection.provider} — ${selection.model}`;
}

function formattedOf(result: Result | undefined): FormattedImpacts | null {
  const impacts = result?.data?.impacts;
  if (!impacts || impacts.errors?.length) {
    return null;
  }
  return formatImpacts(toImpactInput(impacts));
}

function errorsOf(result: Result | undefined): string[] {
  return result?.data?.impacts.errors?.map((error) => error.message) ?? [];
}

function ImpactSelect({ value, onChange }: { value: DuelImpact; onChange: (value: DuelImpact) => void }) {
  return (
    <Field htmlFor="impact" label="Impact to compare">
      <Select value={value} onValueChange={(next) => onChange(next as DuelImpact)}>
        <SelectTrigger id="impact" className={CONTROL_CLASS}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {IMPACTS.map((impact) => (
            <SelectItem key={impact} value={impact}>
              {impact}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

const SOURCES = (
  <>
    <p>
      Each bar is an EcoLogits API estimate for the same task and response
      length, with the world-average electricity mix.
    </p>
    <p>
      Values are converted to one unit so they can be compared. Ranges are
      wider for models whose architecture is not published.
    </p>
    <p>
      Read the <Link href="/methodology">methodology</Link>.
    </p>
  </>
);

export function ComparisonPage() {
  const catalog = useCatalog();
  const [mode, setMode] = useState<"duel" | "mapping">("duel");
  const [scenarioLabel, setScenarioLabel] = useState(TEXT_SCENARIOS[0].label);
  const [impact, setImpact] = useState<DuelImpact>("Electricity");
  const [pickA, setPickA] = useState<Selection | null>(null);
  const [pickB, setPickB] = useState<Selection | null>(null);
  const [mappingLabels, setMappingLabels] = useState<string[] | null>(null);

  const scenario =
    TEXT_SCENARIOS.find((candidate) => candidate.label === scenarioLabel) ??
    TEXT_SCENARIOS[0];
  const tokens = scenario.outputTokenCount ?? 250;

  const selectionA = pickA ?? cleanSelection(catalog.rows, DEFAULT_DUEL_MODELS[0], 0);
  const selectionB = pickB ?? cleanSelection(catalog.rows, DEFAULT_DUEL_MODELS[1], 1);
  const labelA = labelOf(selectionA);
  const labelB = labelOf(selectionB);

  function payloadFor(selection: Selection) {
    const raw = getRawModelNames(catalog.rows, selection.provider, selection.model);
    return raw ? { provider: raw[0], model_name: raw[1], output_token_count: tokens } : null;
  }

  const sameModel = labelA === labelB;
  const resultA = useEstimation(mode === "duel" && !sameModel ? payloadFor(selectionA) : null);
  const resultB = useEstimation(mode === "duel" && !sameModel ? payloadFor(selectionB) : null);
  const formattedA = formattedOf(resultA);
  const formattedB = formattedOf(resultB);

  const duelValues =
    formattedA && formattedB && !sameModel
      ? harmonize(impactValues(formattedA, impact), impactValues(formattedB, impact))
      : null;
  // Same provider: name the models only, so the headline does not repeat it.
  const shareProvider = selectionA.provider === selectionB.provider;
  const summary = duelValues
    ? duelSummary(
        shareProvider ? selectionA.model : labelA,
        shareProvider ? selectionB.model : labelB,
        impact,
        duelValues[0],
        duelValues[1],
      )
    : null;
  const duelBars: BarRow[] = duelValues
    ? [
        { key: "a", label: selectionA.model, sublabel: `Model A · ${selectionA.provider}`, color: SIDE_COLORS.a, ...duelValues[0] },
        { key: "b", label: selectionB.model, sublabel: `Model B · ${selectionB.provider}`, color: SIDE_COLORS.b, ...duelValues[1] },
      ]
    : [];

  const options = useMemo(
    () => catalog.rows.map((row) => ({ label: `${row.providerClean} — ${row.nameClean}`, row })),
    [catalog.rows],
  );
  const defaultMapping = useMemo(() => {
    const defaults = DEFAULT_MAPPING_MODELS.flatMap(([provider, name]) =>
      options.filter((option) => option.row.provider === provider && option.row.name === name),
    ).map((option) => option.label);
    return defaults.length > 0 ? defaults : options.slice(0, 2).map((option) => option.label);
  }, [options]);
  const selectedLabels = (mappingLabels ?? defaultMapping).slice(0, MAX_MODELS);
  const mappingPayloads =
    mode === "mapping"
      ? selectedLabels.flatMap((label) => {
          const payload = payloadFor(splitProviderModel(label) as Selection);
          return payload ? [{ label, payload }] : [];
        })
      : [];
  const mappingResults = useEstimations(mappingPayloads.map((item) => item.payload));
  const mappingEntries = mappingPayloads.flatMap((item, index) => {
    const formatted = formattedOf(mappingResults[index]);
    return formatted ? [{ label: item.label, impacts: formatted }] : [];
  });
  const mapping = mappingRows(mappingEntries, impact);
  const mappingErrors = mappingPayloads.flatMap((item, index) =>
    errorsOf(mappingResults[index]).map((message) => `${item.label}: ${message}`),
  );
  const mappingBars: BarRow[] = (mapping?.rows ?? [])
    .slice()
    .reverse()
    .map((row) => {
      const { provider, model } = splitProviderModel(row.label);
      return { key: row.label, label: model, sublabel: provider, mean: row.mean, min: row.min, max: row.max };
    });

  const caption = `${impact} for one “${taskLabel(scenario.label).toLowerCase()}” request`;

  let duelStatus: React.ReactNode = null;
  if (catalog.isLoading) {
    duelStatus = <StatusLine>Loading the model catalog…</StatusLine>;
  } else if (catalog.error || resultA.error || resultB.error) {
    duelStatus = <StatusLine error>The EcoLogits API is unavailable. Try again in a few minutes.</StatusLine>;
  } else if (sameModel) {
    duelStatus = <StatusLine>Pick two different models to compare them.</StatusLine>;
  } else if (errorsOf(resultA).length + errorsOf(resultB).length > 0) {
    duelStatus = (
      <StatusLine error>
        The API could not estimate this pair: {[...errorsOf(resultA), ...errorsOf(resultB)].join("; ")}
      </StatusLine>
    );
  } else if (!duelValues) {
    duelStatus = <StatusLine>Estimating impacts…</StatusLine>;
  }

  let mappingStatus: React.ReactNode = null;
  if (catalog.isLoading) {
    mappingStatus = <StatusLine>Loading the model catalog…</StatusLine>;
  } else if (catalog.error || mappingResults.some((result) => result.error)) {
    mappingStatus = <StatusLine error>The EcoLogits API is unavailable. Try again in a few minutes.</StatusLine>;
  } else if (selectedLabels.length === 0) {
    mappingStatus = <StatusLine>Pick at least one model to see its estimate.</StatusLine>;
  } else if (mappingErrors.length > 0) {
    mappingStatus = <StatusLine error>{mappingErrors.join("; ")}</StatusLine>;
  } else if (mappingBars.length === 0) {
    mappingStatus = <StatusLine>Estimating impacts…</StatusLine>;
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <h1 className="text-[1.375rem] font-extrabold tracking-[-0.01em] text-ink">Compare models</h1>
        <Segmented name="comparison-mode" legend="Comparison mode" hideLegend options={MODES} value={mode} onChange={setMode} />
        <p className="text-[0.8125rem] text-muted-foreground">Same task, same settings, side by side.</p>
      </div>

      <div className="mt-4 rounded-xl border border-line bg-surface px-4 py-3.5 sm:px-5">
        <div
          className={
            mode === "duel"
              ? "grid gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-[1fr_1.3fr_1.3fr_1fr]"
              : "grid gap-x-4 gap-y-3 sm:grid-cols-2 lg:max-w-[50%]"
          }
        >
          <Field htmlFor="task" label={<span className="tabular">Task · {tokens.toLocaleString("en-US")} output tokens</span>}>
            <TaskSelect id="task" value={scenario.label} onChange={setScenarioLabel} className={CONTROL_CLASS} />
          </Field>
          {mode === "duel" && (
            <>
              <Field htmlFor="model-a" label="Model A">
                <ModelSelect id="model-a" rows={catalog.rows} {...selectionA} onChange={setPickA} className={CONTROL_CLASS} />
              </Field>
              <Field htmlFor="model-b" label="Model B">
                <ModelSelect id="model-b" rows={catalog.rows} {...selectionB} onChange={setPickB} className={CONTROL_CLASS} />
              </Field>
            </>
          )}
          <ImpactSelect value={impact} onChange={setImpact} />
        </div>
      </div>

      {mode === "duel" && (
        <>
          <ModelBars
            className="mt-4"
            title={
              summary?.kind === "duel" ? (
                <span className="flex flex-wrap items-center gap-2.5 font-normal">
                  <span className="tabular rounded-md bg-shell px-2 py-0.5 text-sm font-bold text-white">{summary.badge}</span>
                  <span dangerouslySetInnerHTML={{ __html: summary.html }} />
                </span>
              ) : summary?.kind === "identical" ? (
                <span className="font-normal" dangerouslySetInnerHTML={{ __html: summary.html }} />
              ) : (
                "Model A vs model B"
              )
            }
            caption={caption}
            unit={duelValues?.[0].unit ?? ""}
            rows={duelBars}
            status={duelStatus}
            sources={SOURCES}
            footer={<ApiSource />}
          />
          {!duelStatus && formattedA && formattedB && (
            <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
              {[
                { key: "a", name: "Model A", selection: selectionA, formatted: formattedA, result: resultA },
                { key: "b", name: "Model B", selection: selectionB, formatted: formattedB, result: resultB },
              ].map((side) => (
                <Panel
                  key={side.key}
                  labelledBy={`side-${side.key}`}
                  title={
                    <>
                      <span
                        aria-hidden="true"
                        className="mr-2 inline-block size-2.5 rounded-[2px] align-[0.05em]"
                        style={{ background: SIDE_COLORS[side.key as "a" | "b"] }}
                      />
                      <span className="font-normal text-muted-foreground">{side.name} · </span>
                      {side.selection.model}
                    </>
                  }
                  footer={<ApiSource />}
                >
                  <ImpactLedger
                    impacts={side.formatted}
                    equivalents={buildEquivalentCards(side.formatted, "unit")}
                    composition={compositionOf(side.result.data?.impacts)}
                  />
                </Panel>
              ))}
            </div>
          )}
        </>
      )}

      {mode === "mapping" && (
        <div className="mt-4 grid items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
          <Panel labelledBy="mapping-models" title={`Models (up to ${MAX_MODELS})`}>
            <fieldset>
              <legend className="sr-only">Models to compare</legend>
              <ul className="max-h-[420px] overflow-auto py-1.5">
                {options.map((option) => {
                  const checked = selectedLabels.includes(option.label);
                  const full = !checked && selectedLabels.length >= MAX_MODELS;
                  return (
                    <li key={option.label}>
                      <label
                        className={`flex items-center gap-2.5 px-4 py-1.5 text-sm sm:px-5 ${
                          full ? "cursor-not-allowed text-muted-foreground" : "cursor-pointer text-ink hover:bg-soft"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={full}
                          onChange={() =>
                            setMappingLabels(
                              checked
                                ? selectedLabels.filter((label) => label !== option.label)
                                : [...selectedLabels, option.label],
                            )
                          }
                          className="size-4 shrink-0 accent-[var(--brand)]"
                        />
                        <span className="min-w-0">
                          <span className="block truncate">{option.row.nameClean}</span>
                          <span className="block text-xs text-muted-foreground">{option.row.providerClean}</span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          </Panel>
          <ModelBars
            title="Model mapping"
            caption={caption}
            unit={mapping?.unit ?? ""}
            rows={mappingBars}
            status={mappingStatus}
            sources={SOURCES}
            footer={<ApiSource />}
          />
        </div>
      )}
    </div>
  );
}
