"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { RadioPills } from "@/components/ui/radio-pills";
import { EquivalentGrid } from "@/components/equivalents/equivalent-grid";
import { ImpactGrid } from "@/components/impacts/impact-grid";
import {
  ModelSelector,
  defaultSelection,
} from "@/components/models/model-selector";
import { useCatalog, useElectricityMix, useEstimation } from "@/lib/api/queries";
import {
  DAILY_TOKEN_OPTIONS,
  type OutputMethod,
  companyOutputTokens,
} from "@/lib/config/company";
import { TIME_HORIZONS, type TimeHorizon } from "@/lib/config/constants";
import { COUNTRY_CODES } from "@/lib/config/countries";
import { buildEquivalentCards } from "@/lib/impacts/equivalent-cards";
import { formatImpacts } from "@/lib/impacts/format";
import { toImpactInput } from "@/lib/impacts/from-estimation";
import { getRawModelNames } from "@/lib/models/catalog";
import { combineModelWarnings } from "@/lib/models/warnings";

const KINDS = ["energy", "gwp", "wcf", "adpe"] as const;

const METHOD_LABELS: Record<OutputMethod, string> = {
  pages: "Daily pages",
  tokens: "Daily tokens",
};

export function CompanyForm() {
  const catalog = useCatalog();
  const [selection, setSelection] = useState<{
    provider: string;
    model: string;
  } | null>(null);
  const [employees, setEmployees] = useState(100);
  const [method, setMethod] = useState<OutputMethod>("pages");
  const [pages, setPages] = useState(5);
  const [tokens, setTokens] = useState(10000);
  const [horizon, setHorizon] = useState<TimeHorizon>("Yearly");
  const [zone, setZone] = useState("WOR");

  const current = selection ?? defaultSelection(catalog.rows);
  const rawNames = getRawModelNames(
    catalog.rows,
    current.provider,
    current.model,
  );
  const outputTokens = companyOutputTokens(
    employees,
    method,
    method === "pages" ? pages : tokens,
    horizon,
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
  const mix = useElectricityMix(zone);

  const impacts = estimation.data?.impacts;
  const errors = impacts?.errors?.map((error) => error.message) ?? [];
  const formatted =
    impacts && errors.length === 0
      ? formatImpacts(toImpactInput(impacts))
      : null;
  const warningText = combineModelWarnings(impacts?.warnings);
  const mixWarnings = mix.data?.electricity_mix.warnings ?? [];

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-bold text-forest sm:text-3xl">
          Company calculator
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Estimate the footprint of your whole company, over a day, a week, a
          month or a year.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="grid gap-6">
          {catalog.rows.length > 0 && (
            <ModelSelector
              rows={catalog.rows}
              provider={current.provider}
              model={current.model}
              onChange={setSelection}
            />
          )}

          <div className="grid gap-6 sm:grid-cols-3">
            <label className="grid gap-2">
              <span className="text-sm font-medium text-forest">
                Number of employees using AI tools
              </span>
              <input
                type="number"
                min={1}
                max={10000}
                step={1}
                value={employees}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  if (Number.isFinite(next)) {
                    setEmployees(Math.min(10000, Math.max(1, next)));
                  }
                }}
                className="h-10 rounded-md border border-input bg-surface px-3 text-sm text-ink"
              />
              <span className="text-xs leading-snug text-muted-foreground">
                Employees using AI tools on a regular basis. If you are unsure,
                start with an estimate and adjust later.
              </span>
            </label>

            <RadioPills
              name="output-method"
              legend="Measure usage by"
              options={[
                { value: "pages", label: METHOD_LABELS.pages },
                { value: "tokens", label: METHOD_LABELS.tokens },
              ]}
              value={method}
              onChange={setMethod}
            />

            <RadioPills
              name="time-horizon"
              legend="Time horizon"
              options={(Object.keys(TIME_HORIZONS) as TimeHorizon[]).map(
                (key) => ({ value: key, label: key }),
              )}
              value={horizon}
              onChange={setHorizon}
            />
          </div>
          <p className="text-xs leading-snug text-muted-foreground">
            A page is about 500 words (roughly 1,000 tokens).
          </p>

          <div className="grid gap-6 sm:grid-cols-2">
            {method === "pages" ? (
              <label className="grid gap-2">
                <span className="flex items-center justify-between text-sm font-medium text-forest">
                  Daily pages (per person)
                  <span className="text-muted-foreground">{pages}</span>
                </span>
                <input
                  type="range"
                  min={1}
                  max={100}
                  step={1}
                  value={pages}
                  onChange={(event) => setPages(Number(event.target.value))}
                  className="accent-brand"
                />
              </label>
            ) : (
              <label className="grid gap-2">
                <span className="text-sm font-medium text-forest">
                  Daily tokens (per person)
                </span>
                <select
                  value={tokens}
                  onChange={(event) => setTokens(Number(event.target.value))}
                  className="h-10 rounded-md border border-input bg-surface px-3 text-sm text-ink"
                >
                  {DAILY_TOKEN_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option.toLocaleString("en-US")}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="grid gap-2">
              <span className="text-sm font-medium text-forest">
                Provider location
              </span>
              <select
                value={zone}
                onChange={(event) => setZone(event.target.value)}
                className="h-10 rounded-md border border-border bg-surface px-3 text-sm text-ink"
              >
                {COUNTRY_CODES.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.name}
                  </option>
                ))}
              </select>
              <span className="text-xs leading-snug text-muted-foreground">
                If you do not know, the world average is a good first
                approximation.
              </span>
            </label>
          </div>

          {(warningText || mixWarnings.length > 0) && (
            <ul className="grid gap-1 text-xs text-muted-foreground">
              {warningText && <li>⚠️ {warningText}</li>}
              {mixWarnings.map((warning) => (
                <li key={warning}>⚠️ {warning}</li>
              ))}
            </ul>
          )}

          <div aria-live="polite">
            {estimation.isLoading && payload && (
              <p className="text-sm text-muted-foreground">
                Estimating impacts…
              </p>
            )}

            {(estimation.error || catalog.error) && (
              <p role="alert" className="text-sm text-destructive">
                The EcoLogits API is unavailable. Try again later.
              </p>
            )}

            {errors.length > 0 && (
              <p role="alert" className="text-sm text-destructive">
                Unable to calculate impacts: {errors.join("; ")}
              </p>
            )}

            {formatted && (
              <div className="grid gap-6">
                <div className="text-center">
                  <h2 className="text-sm font-medium text-ink">
                    Estimated environmental impacts of using
                  </h2>
                  <p className="text-lg font-semibold text-forest">
                    {current.model} ({current.provider})
                  </p>
                  <p className="text-xs italic text-muted-foreground">
                    on a {horizon.toLowerCase()} basis in my company
                  </p>
                </div>

                <ImpactGrid impacts={formatted} kinds={[...KINDS]} />

                <div className="grid gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-forest">
                      Equivalents for the environment
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Unit equivalents only for the selected usage
                    </p>
                  </div>
                  <EquivalentGrid
                    cards={buildEquivalentCards(formatted, "company")}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-center">
            <Button
              type="button"
              disabled
              title="Coming soon — export your results as a formatted PDF."
            >
              Generate PDF report
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
