"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { useState } from "react";

import {
  ApiSource,
  StatusLine,
  compositionOf,
} from "@/components/calculator/shared";
import { ImpactLedger } from "@/components/calculator/impact-ledger";
import { ZoneSelect } from "@/components/calculator/zone-select";
import {
  ModelSelect,
  defaultSelection,
} from "@/components/models/model-selector";
import { Button } from "@/components/ui/button";
import { CONTROL_CLASS, Field, Panel } from "@/components/ui/panel";
import { Segmented } from "@/components/ui/segmented";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCatalog, useElectricityMix, useEstimation } from "@/lib/api/queries";
import {
  DAILY_TOKEN_OPTIONS,
  type OutputMethod,
  TOKENS_PER_PAGE,
  companyOutputTokens,
} from "@/lib/config/company";
import { TIME_HORIZONS, type TimeHorizon } from "@/lib/config/constants";
import { buildEquivalentCards } from "@/lib/impacts/equivalent-cards";
import { formatImpacts } from "@/lib/impacts/format";
import { toImpactInput } from "@/lib/impacts/from-estimation";
import { getRawModelNames } from "@/lib/models/catalog";
import { combineModelWarnings } from "@/lib/models/warnings";

const METHODS = [
  { value: "pages", label: "Pages" },
  { value: "tokens", label: "Tokens" },
] as const satisfies ReadonlyArray<{ value: OutputMethod; label: string }>;

const HORIZONS = (Object.keys(TIME_HORIZONS) as TimeHorizon[]).map((key) => ({
  value: key,
  label: key,
}));

const HORIZON_PHRASE: Record<TimeHorizon, string> = {
  Daily: "per working day",
  Weekly: "per week (5 working days)",
  Monthly: "per month (22 working days)",
  Yearly: "per year (260 working days)",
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
  const perPerson = method === "pages" ? pages : tokens;
  const outputTokens = companyOutputTokens(employees, method, perPerson, horizon);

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
  const warnings = [
    combineModelWarnings(impacts?.warnings),
    ...(mix.data?.electricity_mix.warnings ?? []),
  ].filter((warning): warning is string => Boolean(warning));

  let status: React.ReactNode = null;
  if (catalog.isLoading) {
    status = <StatusLine>Loading the model catalog…</StatusLine>;
  } else if (catalog.error || estimation.error) {
    status = <StatusLine error>The EcoLogits API is unavailable. Try again in a few minutes.</StatusLine>;
  } else if (errors.length > 0) {
    status = <StatusLine error>The API could not estimate this usage: {errors.join("; ")}</StatusLine>;
  } else if (!formatted) {
    status = <StatusLine>Estimating impacts…</StatusLine>;
  }

  return (
    <>
      <div className="mt-4 rounded-xl border border-line bg-surface px-4 py-3.5 sm:px-5">
        <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_auto_1fr]">
          <Field htmlFor="company-model" label="Model">
            <ModelSelect
              id="company-model"
              rows={catalog.rows}
              provider={current.provider}
              model={current.model}
              onChange={setSelection}
              className={CONTROL_CLASS}
            />
          </Field>
          <Field htmlFor="employees" label="Employees using AI">
            <input
              id="employees"
              type="number"
              inputMode="numeric"
              min={1}
              max={10000}
              step={1}
              value={employees}
              onChange={(event) => {
                const next = Number(event.target.value);
                if (Number.isFinite(next)) {
                  setEmployees(Math.min(10000, Math.max(1, Math.round(next))));
                }
              }}
              className={`${CONTROL_CLASS} tabular`}
            />
          </Field>
          <Segmented
            name="output-method"
            legend="Measure usage in"
            options={METHODS}
            value={method}
            onChange={setMethod}
          />
          <Field htmlFor="company-mix" label="Data center electricity">
            <ZoneSelect
              id="company-mix"
              value={zone}
              onChange={setZone}
              className={CONTROL_CLASS}
            />
          </Field>
          {method === "pages" ? (
            <Field
              htmlFor="pages"
              className="sm:col-span-2"
              label={<span className="tabular">Pages per person per day · {pages}</span>}
            >
              <input
                id="pages"
                type="range"
                min={1}
                max={100}
                step={1}
                value={pages}
                onChange={(event) => setPages(Number(event.target.value))}
                className="mt-3 w-full"
              />
            </Field>
          ) : (
            <Field htmlFor="daily-tokens" className="sm:col-span-2" label="Tokens per person per day">
              <Select
                value={String(tokens)}
                onValueChange={(value) => setTokens(Number(value))}
              >
                <SelectTrigger id="daily-tokens" className={CONTROL_CLASS}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DAILY_TOKEN_OPTIONS.map((option) => (
                    <SelectItem key={option} value={String(option)}>
                      {option.toLocaleString("en-US")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          )}
          <Segmented
            name="time-horizon"
            legend="Time horizon"
            variant="tabs"
            className="sm:col-span-2"
            options={HORIZONS}
            value={horizon}
            onChange={setHorizon}
          />
        </div>
        {warnings.length > 0 && (
          <ul className="mt-3 grid gap-1 border-t border-line pt-2.5 text-xs leading-snug text-muted-foreground">
            {warnings.map((warning) => (
              <li key={warning} className="flex items-start gap-1.5">
                <TriangleAlert aria-hidden="true" className="mt-px size-3.5 shrink-0 text-elec" />
                {warning}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel
          labelledBy="company-impacts-title"
          title={`Estimated impacts ${HORIZON_PHRASE[horizon]}`}
          footer={<ApiSource />}
        >
          <p className="px-4 pt-3 text-xs text-muted-foreground sm:px-5">
            {employees.toLocaleString("en-US")} people using {current.model || "the selected model"}.
          </p>
          <div aria-live="polite">
            {status}
            {!status && formatted && (
              <ImpactLedger
                impacts={formatted}
                equivalents={buildEquivalentCards(formatted, "company")}
                composition={compositionOf(impacts)}
              />
            )}
          </div>
        </Panel>

        <Panel
          labelledBy="company-basis-title"
          title="How the usage is counted"
          footer={
            <>
              Counted in this calculator from your inputs; impacts come from the
              EcoLogits API.{" "}
              <Link href="/methodology" className="font-medium text-ink underline">
                Methodology
              </Link>
            </>
          }
        >
          <dl className="tabular px-4 py-2 text-sm sm:px-5">
            {[
              ["Employees", employees],
              [method === "pages" ? "Pages per person per day" : "Tokens per person per day", perPerson],
              ["Working days", TIME_HORIZONS[horizon]],
            ].map(([term, amount]) => (
              <div key={term} className="flex justify-between gap-4 border-b border-line py-2">
                <dt className="text-muted-foreground">{term}</dt>
                <dd className="font-semibold">{amount.toLocaleString("en-US")}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 py-2">
              <dt className="font-semibold text-ink">Output tokens estimated</dt>
              <dd className="font-bold">{outputTokens.toLocaleString("en-US")}</dd>
            </div>
          </dl>
          <p className="px-4 text-xs leading-relaxed text-muted-foreground sm:px-5">
            A page is about 500 words, counted as {TOKENS_PER_PAGE.toLocaleString("en-US")} tokens.
            If you are unsure of the headcount, start with an estimate and adjust later.
          </p>
          <div className="px-4 pb-4 pt-4 sm:px-5">
            <Button type="button" variant="outline" disabled title="Export as a PDF report is coming soon.">
              PDF report · coming soon
            </Button>
          </div>
        </Panel>
      </div>
    </>
  );
}
