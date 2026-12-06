"use client";

import { useMemo, useState } from "react";
import writeExcelFile from "write-excel-file/browser";

import { useCatalog, useEstimations } from "@/lib/api/queries";
import {
  buildExpertCompanySummary,
  validateRows,
  type ExpertCompanyRow,
} from "@/lib/company-expert";
import { COUNTRY_CODES } from "@/lib/config/countries";

const INITIAL_ROW: ExpertCompanyRow = {
  id: 1,
  modelId: "",
  tokensPerUser: "50000",
  users: "10",
  location: "WOR",
};

const HORIZONS = ["Daily", "Weekly", "Monthly", "Yearly"] as const;
type Horizon = (typeof HORIZONS)[number];

export function ExpertCompanyForm() {
  const catalog = useCatalog();
  const [rows, setRows] = useState<ExpertCompanyRow[]>([INITIAL_ROW]);
  const [horizon, setHorizon] = useState<Horizon>("Monthly");
  const [submitted, setSubmitted] = useState(false);
  const errors = validateRows(rows);
  const requests = useMemo(
    () =>
      submitted && errors.length === 0
        ? rows.map((row) => {
            const [provider, model_name] = row.modelId.split("\0");
            return {
              provider,
              model_name,
              output_token_count: Number(row.tokensPerUser) * Number(row.users),
              electricity_mix_zone: row.location,
            };
          })
        : [],
    [errors.length, rows, submitted],
  );
  const estimations = useEstimations(requests);

  const summary = useMemo(() => {
    if (!submitted || requests.length === 0) return [];
    return buildExpertCompanySummary(
      rows.map((row, index) => {
        const [provider, model] = row.modelId.split("\0");
        const selected = catalog.rows.find(
          (item) => item.provider === provider && item.name === model,
        );
        return {
          row,
          provider: selected?.providerClean ?? provider,
          model: selected?.nameClean ?? model,
          locationName: COUNTRY_CODES.find((country) => country.code === row.location)?.name ?? row.location,
          outputTokens: requests[index].output_token_count,
          impacts: estimations[index]?.data?.impacts,
        };
      }),
    );
  }, [catalog.rows, estimations, requests, rows, submitted]);

  function updateRow(id: number, patch: Partial<ExpertCompanyRow>) {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
    setSubmitted(false);
  }

  async function downloadSummary() {
    const columns = [
      "Provider",
      "Model",
      "Usage location",
      `${horizon} output tokens`,
      "Energy",
      "GWP",
      "ADPe",
      "PE",
      "WCF",
    ];
    const data = [
      columns,
      ...summary.map((item) => [
        item.provider,
        item.model,
        item.location,
        item.tokens,
        item.impacts.energy ?? "",
        item.impacts.gwp ?? "",
        item.impacts.adpe ?? "",
        item.impacts.pe ?? "",
        item.impacts.wcf ?? "",
      ]),
    ];
    const blob = await writeExcelFile(data).toBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "expert_company_token_summary.xlsx";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-6">
      <header>
        <h1 className="text-2xl font-bold text-forest sm:text-3xl">Expert company calculator</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Combine usage across models, teams, and provider locations. Impacts are
          estimated through the EcoLogits API.
        </p>
      </header>

      <section aria-labelledby="usage-heading" className="grid gap-5 rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="usage-heading" className="text-lg font-semibold text-forest">Usage scenarios</h2>
            <p className="text-sm text-muted-foreground">Tokens are per user for selected period.</p>
          </div>
          <label className="grid gap-1 text-sm font-medium">
            Time horizon
            <select value={horizon} onChange={(event) => setHorizon(event.target.value as Horizon)} className="h-10 rounded-md border border-input bg-surface px-3">
              {HORIZONS.map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <caption className="sr-only">Expert company usage scenarios</caption>
            <thead>
              <tr className="border-b border-line text-muted-foreground">
                <th scope="col" className="p-2">Provider and model</th>
                <th scope="col" className="p-2">Tokens per user</th>
                <th scope="col" className="p-2">Users</th>
                <th scope="col" className="p-2">Usage location</th>
                <th scope="col" className="p-2"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.id} className="border-b border-line last:border-0">
                  <td className="p-2">
                    <label className="sr-only" htmlFor={`model-${row.id}`}>Row {index + 1} provider and model</label>
                    <select id={`model-${row.id}`} value={row.modelId} onChange={(event) => updateRow(row.id, { modelId: event.target.value })} className="h-10 w-full rounded-md border border-input bg-surface px-2" required>
                      <option value="">Select a model</option>
                      {catalog.rows.map((model) => (
                        <option key={`${model.provider}\0${model.name}`} value={`${model.provider}\0${model.name}`}>
                          {model.providerClean} / {model.nameClean}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-2">
                    <label className="sr-only" htmlFor={`tokens-${row.id}`}>Row {index + 1} tokens per user</label>
                    <input id={`tokens-${row.id}`} type="number" min="0" step="1" value={row.tokensPerUser} onChange={(event) => updateRow(row.id, { tokensPerUser: event.target.value })} className="h-10 w-36 rounded-md border border-input bg-surface px-2" required />
                  </td>
                  <td className="p-2">
                    <label className="sr-only" htmlFor={`users-${row.id}`}>Row {index + 1} number of users</label>
                    <input id={`users-${row.id}`} type="number" min="1" step="1" value={row.users} onChange={(event) => updateRow(row.id, { users: event.target.value })} className="h-10 w-28 rounded-md border border-input bg-surface px-2" required />
                  </td>
                  <td className="p-2">
                    <label className="sr-only" htmlFor={`location-${row.id}`}>Row {index + 1} usage location</label>
                    <select id={`location-${row.id}`} value={row.location} onChange={(event) => updateRow(row.id, { location: event.target.value })} className="h-10 w-full rounded-md border border-input bg-surface px-2" required>
                      {COUNTRY_CODES.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
                    </select>
                  </td>
                  <td className="p-2">
                    <button type="button" onClick={() => { setRows((current) => current.filter((item) => item.id !== row.id)); setSubmitted(false); }} aria-label={`Remove row ${index + 1}`} className="rounded px-2 py-1 text-destructive hover:bg-soft" disabled={rows.length === 1}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {errors.length > 0 && (
          <ul aria-live="polite" className="grid gap-1 text-sm text-destructive">
            {errors.map((error) => <li key={error}>{error}</li>)}
          </ul>
        )}
        {catalog.error && <p role="alert" className="text-sm text-destructive">Could not load models. Try again later.</p>}

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => { setRows((current) => [...current, { ...INITIAL_ROW, id: Math.max(0, ...current.map((row) => row.id)) + 1, modelId: "", tokensPerUser: "", users: "" }]); setSubmitted(false); }} className="rounded-lg border border-line px-4 py-2 font-semibold text-ink hover:bg-soft">Add scenario</button>
          <button type="button" onClick={() => setSubmitted(true)} disabled={errors.length > 0 || catalog.rows.length === 0} className="rounded-lg bg-brand px-4 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">Run calculations</button>
        </div>
      </section>

      {submitted && (
        <section aria-labelledby="summary-heading" aria-live="polite" className="grid gap-4 rounded-2xl border border-border bg-surface p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="summary-heading" className="text-lg font-semibold text-forest">{horizon} token summary</h2>
              <p className="text-sm text-muted-foreground">Grouped by provider, model, and usage location.</p>
            </div>
            <button type="button" disabled={!summary.length || estimations.some((query) => query.isLoading)} onClick={() => void downloadSummary()} className="rounded-lg border border-line px-4 py-2 font-semibold text-ink hover:bg-soft disabled:opacity-50">Download Excel</button>
          </div>
          {estimations.some((query) => query.isLoading) && <p role="status">Calculating impacts…</p>}
          {estimations.some((query) => query.error) && <p role="alert" className="text-sm text-destructive">Some impact requests failed. Try again later.</p>}
          {summary.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">{horizon} token and impact summary</caption>
                <thead><tr className="border-b border-line">{["Provider", "Model", "Usage location", `${horizon} output tokens`, "Energy", "GWP", "ADPe", "PE", "WCF"].map((heading) => <th key={heading} scope="col" className="p-2">{heading}</th>)}</tr></thead>
                <tbody>{summary.map((item) => <tr key={`${item.provider}-${item.model}-${item.location}`} className="border-b border-line last:border-0">
                  <td className="p-2">{item.provider}</td><td className="p-2">{item.model}</td><td className="p-2">{item.location}</td><td className="p-2">{item.tokens.toLocaleString()}</td>
                  {(["energy", "gwp", "adpe", "pe", "wcf"] as const).map((kind) => <td key={kind} className="p-2">{item.impacts[kind] ?? "—"}</td>)}
                </tr>)}</tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
