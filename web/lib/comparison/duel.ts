/**
 * Model comparison maths, ported from `src/ui/pages/model_comparison.py`.
 *
 * Pure functions only: unit harmonisation, duel sentence, normalized radar
 * values and mapping rows. The React layer renders the result.
 */

import {
  type FormattedImpacts,
  type ImpactKind,
  formatNumber,
} from "@/lib/impacts/format";
import { type Unit, baseMagnitude, convert } from "@/lib/impacts/units";

export const DUEL_IMPACTS = {
  Electricity: { kind: "energy", noun: "energy" },
  "Carbon Footprint": { kind: "gwp", noun: "carbon" },
  Water: { kind: "wcf", noun: "water" },
  "Metals & Minerals": { kind: "adpe", noun: "metals & minerals" },
  "Fossil Fuels": { kind: "pe", noun: "fossil fuels" },
} as const satisfies Record<string, { kind: ImpactKind; noun: string }>;

export type DuelImpact = keyof typeof DUEL_IMPACTS;

export type ImpactValues = {
  mean: number;
  min: number;
  max: number;
  unit: Unit;
};

export function impactValues(
  impacts: FormattedImpacts,
  impact: DuelImpact,
): ImpactValues {
  const value = impacts[DUEL_IMPACTS[impact].kind];
  return {
    mean: value.value,
    min: value.min ?? value.value,
    max: value.max ?? value.value,
    unit: value.unit,
  };
}

function toUnit(values: ImpactValues, unit: Unit): ImpactValues {
  if (values.unit === unit) {
    return values;
  }
  return {
    mean: convert(values.mean, values.unit, unit),
    min: convert(values.min, values.unit, unit),
    max: convert(values.max, values.unit, unit),
    unit,
  };
}

/** Convert both sides to the unit of the largest mean. */
export function harmonize(
  a: ImpactValues,
  b: ImpactValues,
): [ImpactValues, ImpactValues] {
  const target =
    baseMagnitude(a.mean, a.unit) >= baseMagnitude(b.mean, b.unit)
      ? a.unit
      : b.unit;
  return [toUnit(a, target), toUnit(b, target)];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Exact half-to-even rounding, like Python's `round(float)`. */
export function roundHalfEven(value: number): number {
  const floor = Math.floor(value);
  const fraction = value - floor;
  if (fraction === 0.5) {
    return floor % 2 === 0 ? floor : floor + 1;
  }
  return Math.round(value);
}

export function splitProviderModel(label: string): {
  provider: string;
  model: string;
} {
  const separator = label.indexOf(" — ");
  if (separator === -1) {
    return { provider: "", model: label };
  }
  return {
    provider: label.slice(0, separator).trim(),
    model: label.slice(separator + 3).trim(),
  };
}

function phrase(label: string): string {
  const { provider, model } = splitProviderModel(label);
  return provider
    ? `<b>${escapeHtml(model)}</b> from ${escapeHtml(provider)}`
    : `<b>${escapeHtml(model)}</b>`;
}

export type DuelSummary =
  | { kind: "unavailable" }
  | { kind: "identical"; html: string }
  | { kind: "duel"; badge: string; html: string };

/**
 * Build the duel badge and sentence.
 *
 * HTML is safe: every interpolated value is escaped.
 */
export function duelSummary(
  labelA: string,
  labelB: string,
  impact: DuelImpact,
  a: ImpactValues,
  b: ImpactValues,
): DuelSummary {
  const { noun } = DUEL_IMPACTS[impact];
  const aFirst = a.mean >= b.mean;
  const small = aFirst ? b.mean : a.mean;
  const large = aFirst ? a.mean : b.mean;

  if (small <= 0 || large <= 0) {
    return { kind: "unavailable" };
  }

  const ratio = large / small;
  if (Math.abs(ratio - 1) < 0.005) {
    return {
      kind: "identical",
      html: `${escapeHtml(labelA)} and ${escapeHtml(labelB)} have nearly identical ${noun} impacts (${formatNumber(a.mean)} ${a.unit}).`,
    };
  }

  if (aFirst) {
    if (ratio < 2) {
      const percent = roundHalfEven((ratio - 1) * 100);
      return {
        kind: "duel",
        badge: `+${percent}%`,
        html: `${phrase(labelA)} uses ${percent}% more ${noun} than ${phrase(labelB)}`,
      };
    }
    const times = formatNumber(ratio, 2);
    return {
      kind: "duel",
      badge: `${times}×`,
      html: `${phrase(labelA)} uses ${times}× more ${noun} than ${phrase(labelB)}`,
    };
  }

  if (ratio < 2) {
    const percent = roundHalfEven((1 - 1 / ratio) * 100);
    return {
      kind: "duel",
      badge: `-${percent}%`,
      html: `${phrase(labelA)} uses ${percent}% less ${noun} than ${phrase(labelB)}`,
    };
  }
  const times = formatNumber(ratio, 2);
  return {
    kind: "duel",
    badge: `${times}×`,
    html: `${phrase(labelA)} uses ${times}× less ${noun} than ${phrase(labelB)}`,
  };
}

export type RadarDatum = {
  category: DuelImpact;
  a: number;
  b: number;
  aLabel: string;
  bLabel: string;
};

/** Normalize each axis to the peak of the two models. */
export function radarData(
  a: FormattedImpacts,
  b: FormattedImpacts,
): RadarDatum[] {
  return (Object.keys(DUEL_IMPACTS) as DuelImpact[]).map((category) => {
    const [aValues, bValues] = harmonize(
      impactValues(a, category),
      impactValues(b, category),
    );
    const peak = Math.max(aValues.mean, bValues.mean);
    return {
      category,
      a: peak > 0 ? aValues.mean / peak : 0,
      b: peak > 0 ? bValues.mean / peak : 0,
      aLabel: `${formatNumber(aValues.mean)} ${aValues.unit}`,
      bLabel: `${formatNumber(bValues.mean)} ${bValues.unit}`,
    };
  });
}

export type RangeRow = ImpactValues & { label: string };

/** Harmonize mapping rows to one unit, sorted by ascending mean. */
export function mappingRows(
  entries: Array<{ label: string; impacts: FormattedImpacts }>,
  impact: DuelImpact,
): { rows: RangeRow[]; unit: Unit } | null {
  const values = entries.map((entry) => ({
    label: entry.label,
    ...impactValues(entry.impacts, impact),
  }));
  if (values.length === 0) {
    return null;
  }

  const target = values.reduce((largest, row) =>
    baseMagnitude(row.mean, row.unit) >
    baseMagnitude(largest.mean, largest.unit)
      ? row
      : largest,
  ).unit;

  const rows = values
    .map((row) => ({ ...toUnit(row, target), label: row.label }))
    .sort((a, b) => a.mean - b.mean);

  return { rows, unit: target };
}
