"use client";

import { useMemo, useState } from "react";

import { ImpactRadar } from "@/components/charts/impact-radar";
import { ImpactRangeBars } from "@/components/charts/impact-range-bars";
import { ScenarioSelect } from "@/components/calculator/scenario-select";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioPills } from "@/components/ui/radio-pills";
import { useCatalog, useEstimation, useEstimations } from "@/lib/api/queries";
import {
  DUEL_IMPACTS,
  type DuelImpact,
  duelSummary,
  harmonize,
  impactValues,
  mappingRows,
  radarData,
} from "@/lib/comparison/duel";
import { TEXT_SCENARIOS } from "@/lib/config/scenarios";
import { type FormattedImpacts, formatImpacts } from "@/lib/impacts/format";
import { toImpactInput } from "@/lib/impacts/from-estimation";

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

type ModelOption = { label: string; provider: string; name: string };

const IMPACT_OPTIONS = (Object.keys(DUEL_IMPACTS) as DuelImpact[]).map(
  (label) => ({ value: label, label }),
);

function defaultIndex(options: ModelOption[], key: [string, string], fallback: number) {
  const index = options.findIndex(
    (option) => option.provider === key[0] && option.name === key[1],
  );
  return index >= 0 ? index : Math.min(fallback, options.length - 1);
}

function formattedEstimate(
  result: { data?: { impacts: Parameters<typeof toImpactInput>[0] } } | undefined,
): FormattedImpacts | null {
  const impacts = result?.data?.impacts;
  if (!impacts || impacts.errors?.length) {
    return null;
  }
  return formatImpacts(toImpactInput(impacts));
}

function errorsOf(result: { data?: { impacts: Parameters<typeof toImpactInput>[0] } } | undefined) {
  return result?.data?.impacts.errors?.map((error) => error.message) ?? [];
}

function ModelSelect({
  id,
  label,
  options,
  value,
  onChange,
}: {
  id: string;
  label: string;
  options: ModelOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-medium text-forest">
        {label}
      </label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder="Select a model" />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.label} value={option.label}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function ComparisonPage() {
  const catalog = useCatalog();
  const [mode, setMode] = useState<"duel" | "mapping">("duel");
  const [scenarioLabel, setScenarioLabel] = useState(
    TEXT_SCENARIOS[0].label,
  );
  const [duelImpact, setDuelImpact] = useState<DuelImpact>("Electricity");
  const [mappingImpact, setMappingImpact] =
    useState<DuelImpact>("Carbon Footprint");
  const [duelALabel, setDuelALabel] = useState<string | null>(null);
  const [duelBLabel, setDuelBLabel] = useState<string | null>(null);
  const [mappingLabels, setMappingLabels] = useState<string[] | null>(null);

  const scenario =
    TEXT_SCENARIOS.find((candidate) => candidate.label === scenarioLabel) ??
    TEXT_SCENARIOS[0];

  const options = useMemo<ModelOption[]>(
    () =>
      catalog.rows.map((row) => ({
        label: `${row.providerClean} — ${row.nameClean}`,
        provider: row.provider,
        name: row.name,
      })),
    [catalog.rows],
  );

  const defaultA = options[defaultIndex(options, DEFAULT_DUEL_MODELS[0], 0)]?.label;
  const defaultB = options[
    defaultIndex(options, DEFAULT_DUEL_MODELS[1], options.length > 1 ? 1 : 0)
  ]?.label;
  const labelA = duelALabel ?? defaultA ?? "";
  const labelB = duelBLabel ?? defaultB ?? "";

  const defaultMapping = useMemo(() => {
    const defaults = DEFAULT_MAPPING_MODELS.filter(([provider, name]) =>
      options.some(
        (option) => option.provider === provider && option.name === name,
      ),
    ).map(
      ([provider, name]) =>
        options.find(
          (option) => option.provider === provider && option.name === name,
        )!.label,
    );
    return defaults.length > 0 ? defaults : options.slice(0, 2).map((o) => o.label);
  }, [options]);
  const selectedLabels = (mappingLabels ?? defaultMapping).slice(0, MAX_MODELS);

  function payloadFor(label: string) {
    const option = options.find((candidate) => candidate.label === label);
    if (!option || !scenario.outputTokenCount) {
      return null;
    }
    return {
      provider: option.provider,
      model_name: option.name,
      output_token_count: scenario.outputTokenCount,
    };
  }

  const sameModel = labelA === labelB;
  const resultA = useEstimation(sameModel ? null : payloadFor(labelA));
  const resultB = useEstimation(sameModel ? null : payloadFor(labelB));

  const mappingPayloads = selectedLabels
    .map((label) => ({ label, payload: payloadFor(label) }))
    .filter(
      (item): item is { label: string; payload: NonNullable<ReturnType<typeof payloadFor>> } =>
        item.payload !== null,
    );
  const mappingResults = useEstimations(
    mappingPayloads.map((item) => item.payload),
  );

  const formattedA = formattedEstimate(resultA);
  const formattedB = formattedEstimate(resultB);
  const errorsA = errorsOf(resultA);
  const errorsB = errorsOf(resultB);

  const duelValues =
    formattedA && formattedB && !sameModel
      ? harmonize(
          impactValues(formattedA, duelImpact),
          impactValues(formattedB, duelImpact),
        )
      : null;
  const summary = duelValues
    ? duelSummary(labelA, labelB, duelImpact, duelValues[0], duelValues[1])
    : null;

  const mappingEntries = mappingPayloads.flatMap((item, index) => {
    const formatted = formattedEstimate(mappingResults[index]);
    return formatted ? [{ label: item.label, impacts: formatted }] : [];
  });
  const mapping = mappingRows(mappingEntries, mappingImpact);
  const mappingErrors = mappingPayloads.flatMap((item, index) =>
    errorsOf(mappingResults[index]).map(
      (message) => `${item.label}: ${message}`,
    ),
  );

  return (
    <div className="grid gap-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-forest sm:text-3xl">
          Compare models
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-muted-foreground">
          Same task, same settings — side-by-side estimated impacts to spot the
          most frugal model.
        </p>
        <div className="mt-4 flex justify-center">
          <RadioPills
            name="comparison-mode"
            legend="Comparison mode"
            className="grid gap-2"
            options={[
              { value: "duel", label: "1 vs 1" },
              { value: "mapping", label: "Model mapping" },
            ]}
            value={mode}
            onChange={setMode}
          />
        </div>
      </div>

      <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="grid gap-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <ScenarioSelect value={scenario.label} onChange={setScenarioLabel} />
            {catalog.isLoading && (
              <p className="self-end text-sm text-muted-foreground">
                Loading the model catalog…
              </p>
            )}
          </div>

          {scenario.outputTokenCount && (
            <p className="text-xs text-muted-foreground">
              Task settings: {scenario.outputTokenCount.toLocaleString("en-US")}{" "}
              output tokens
            </p>
          )}

          {catalog.error && (
            <p role="alert" className="text-sm text-destructive">
              The EcoLogits API is unavailable. Try again later.
            </p>
          )}

          {options.length === 0 && !catalog.isLoading && !catalog.error && (
            <p role="alert" className="text-sm text-destructive">
              No compatible models are available for this task.
            </p>
          )}

          {options.length > 0 && mode === "duel" && (
            <>
              <div className="grid items-end gap-4 sm:grid-cols-[1fr_1.2fr_1fr]">
                <ModelSelect
                  id="model-a"
                  label="Model A"
                  options={options}
                  value={labelA}
                  onChange={setDuelALabel}
                />
                <RadioPills
                  name="duel-impact"
                  legend="Impact to compare"
                  options={IMPACT_OPTIONS}
                  value={duelImpact}
                  onChange={setDuelImpact}
                />
                <ModelSelect
                  id="model-b"
                  label="Model B"
                  options={options}
                  value={labelB}
                  onChange={setDuelBLabel}
                />
              </div>

              {sameModel && (
                <p role="alert" className="text-sm text-amber-700">
                  Select two different models to compare.
                </p>
              )}

              {[errorsA, errorsB].flat().map((message) => (
                <p key={message} role="alert" className="text-sm text-destructive">
                  {message}
                </p>
              ))}

              <div aria-live="polite">
                {(resultA.isLoading || resultB.isLoading) && !sameModel && (
                  <p className="text-sm text-muted-foreground">
                    Estimating impacts…
                  </p>
                )}

                {(resultA.error || resultB.error) && (
                  <p role="alert" className="text-sm text-destructive">
                    The EcoLogits API is unavailable. Try again later.
                  </p>
                )}

                {summary && duelValues && (
                  <div className="grid gap-6">
                    <div className="rounded-xl border border-border p-5">
                      {summary.kind === "unavailable" && (
                        <p className="text-sm text-muted-foreground">
                          Comparison is not available for these values.
                        </p>
                      )}
                      {summary.kind === "identical" && (
                        <p
                          className="text-sm text-forest"
                          dangerouslySetInnerHTML={{ __html: summary.html }}
                        />
                      )}
                      {summary.kind === "duel" && (
                        <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:text-left">
                          <span className="rounded-full bg-brand px-3 py-1 text-sm font-semibold text-white">
                            {summary.badge}
                          </span>
                          <p
                            className="text-sm text-ink"
                            dangerouslySetInnerHTML={{ __html: summary.html }}
                          />
                        </div>
                      )}

                      <div className="mt-6">
                        <ImpactRangeBars
                          rows={[
                            { label: labelA, ...duelValues[0] },
                            { label: labelB, ...duelValues[1] },
                          ]}
                          impactLabel={duelImpact}
                          unit={duelValues[0].unit}
                        />
                      </div>
                    </div>

                    {formattedA && formattedB && (
                      <details className="rounded-xl border border-border p-5">
                        <summary className="cursor-pointer text-sm font-medium text-forest">
                          Full impacts delta breakdown
                        </summary>
                        <ImpactRadar
                          data={radarData(formattedA, formattedB)}
                          labelA={labelA}
                          labelB={labelB}
                        />
                      </details>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          {options.length > 0 && mode === "mapping" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <fieldset className="grid gap-2">
                  <legend className="mb-1 text-sm font-medium text-forest">
                    Models to compare (up to {MAX_MODELS})
                  </legend>
                  <div className="max-h-64 overflow-auto rounded-md border border-border p-2">
                    {options.map((option) => {
                      const checked = selectedLabels.includes(option.label);
                      return (
                        <label
                          key={option.label}
                          className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm text-ink hover:bg-secondary"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const next = checked
                                ? selectedLabels.filter(
                                    (label) => label !== option.label,
                                  )
                                : [...selectedLabels, option.label].slice(
                                    0,
                                    MAX_MODELS,
                                  );
                              setMappingLabels(next);
                            }}
                            className="size-4 accent-brand"
                          />
                          {option.label}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <RadioPills
                  name="mapping-impact"
                  legend="Impact to map"
                  options={IMPACT_OPTIONS}
                  value={mappingImpact}
                  onChange={setMappingImpact}
                />
              </div>

              {selectedLabels.length === 0 && (
                <p role="alert" className="text-sm text-muted-foreground">
                  Select at least one model above to see its estimated impacts.
                </p>
              )}

              {mappingResults.some((result) => result.isLoading) && (
                <p className="text-sm text-muted-foreground">
                  Estimating impacts…
                </p>
              )}

              {mappingResults.some((result) => result.error) && (
                <p role="alert" className="text-sm text-destructive">
                  The EcoLogits API is unavailable. Try again later.
                </p>
              )}

              {mappingErrors.map((message) => (
                <p key={message} role="alert" className="text-sm text-destructive">
                  {message}
                </p>
              ))}

              {mapping && mapping.rows.length > 0 && (
                <div className="rounded-xl border border-border p-5">
                  <ImpactRangeBars
                    rows={mapping.rows}
                    impactLabel={mappingImpact}
                    unit={mapping.unit}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
