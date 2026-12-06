import type { EstimationImpacts } from "@/lib/api/client";
import { IMPACT_KINDS, formatImpact } from "@/lib/impacts/format";
import { convert, type Unit } from "@/lib/impacts/units";

export type ExpertCompanyRow = {
  id: number;
  modelId: string;
  tokensPerUser: string;
  users: string;
  location: string;
};

export type ExpertCompanySummary = {
  provider: string;
  model: string;
  location: string;
  tokens: number;
  impacts: Partial<Record<(typeof IMPACT_KINDS)[number], string>>;
};

export function validateRows(rows: ExpertCompanyRow[]): string[] {
  const errors: string[] = [];
  rows.forEach((row, index) => {
    const number = index + 1;
    if (!row.modelId) errors.push(`Row ${number}: select a model.`);
    if (row.tokensPerUser === "" || !Number.isSafeInteger(Number(row.tokensPerUser)) || Number(row.tokensPerUser) < 0) {
      errors.push(`Row ${number}: tokens per user must be a non-negative whole number.`);
    }
    if (row.users === "" || !Number.isSafeInteger(Number(row.users)) || Number(row.users) < 1) {
      errors.push(`Row ${number}: users must be a positive whole number.`);
    }
    if (!row.location) errors.push(`Row ${number}: select a location.`);
  });
  if (rows.length === 0) errors.push("Add at least one row.");
  return errors;
}

type SummaryInput = {
  row: ExpertCompanyRow;
  provider: string;
  model: string;
  locationName: string;
  outputTokens: number;
  impacts?: EstimationImpacts;
};

export function buildExpertCompanySummary(inputs: SummaryInput[]): ExpertCompanySummary[] {
  const groups = new Map<string, ExpertCompanySummary>();
  const impactTotals = new Map<
    string,
    Partial<Record<(typeof IMPACT_KINDS)[number], number>>
  >();
  const unavailableGroups = new Set<string>();
  const targetUnits: Record<(typeof IMPACT_KINDS)[number], Unit> = {
    energy: "kWh",
    gwp: "kgCO2eq",
    adpe: "kgSbeq",
    pe: "MJ",
    wcf: "L",
  };

  for (const input of inputs) {
    const key = JSON.stringify([input.provider, input.model, input.locationName]);
    let summary = groups.get(key);
    if (!summary) {
      summary = {
        provider: input.provider,
        model: input.model,
        location: input.locationName,
        tokens: 0,
        impacts: {},
      };
      groups.set(key, summary);
    }
    summary.tokens += input.outputTokens;

    if (!input.impacts || input.impacts.errors?.length) {
      unavailableGroups.add(key);
      continue;
    }
    let totals = impactTotals.get(key);
    if (!totals) {
      totals = {};
      impactTotals.set(key, totals);
    }
    for (const kind of IMPACT_KINDS) {
      const interval = input.impacts[kind];
      const values = typeof interval.value === "number"
        ? { min: interval.value, max: interval.value }
        : interval.value;
      const unit = targetUnits[kind];
      const fromUnit = interval.unit as Unit;
      const toBase = (value: number) => convert(value, fromUnit, unit);
      const mean = (values.min + values.max) / 2;
      totals[kind] = (totals[kind] ?? 0) + toBase(mean);
    }
  }
  const summaries = [...groups].map(([key, summary]) => {
    const totals = unavailableGroups.has(key) ? undefined : impactTotals.get(key);
    if (totals) {
      for (const kind of IMPACT_KINDS) {
        const total = totals[kind];
        if (total !== undefined) {
          const formatted = formatImpact(kind, total, targetUnits[kind]);
          summary.impacts[kind] = `${formatted.value} ${formatted.unit}`;
        }
      }
    }
    return summary;
  });
  if (summaries.length > 1) {
    const total: ExpertCompanySummary = {
      provider: "All scenarios",
      model: "—",
      location: "—",
      tokens: summaries.reduce((sum, summary) => sum + summary.tokens, 0),
      impacts: {},
    };
    if (unavailableGroups.size === 0) {
      for (const kind of IMPACT_KINDS) {
        const value = [...impactTotals.values()].reduce(
          (sum, totals) => sum + (totals[kind] ?? 0),
          0,
        );
        const formatted = formatImpact(kind, value, targetUnits[kind]);
        total.impacts[kind] = `${formatted.value} ${formatted.unit}`;
      }
    }
    summaries.push(total);
  }
  return summaries;
}
