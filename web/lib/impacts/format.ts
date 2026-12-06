/**
 * Impact formatting, ported from `src/core/formatting.py`.
 *
 * Values are formatted with up to `sig` significant digits, never in
 * scientific notation, then auto-scaled to a readable unit.
 */

import { type Quantity, type Unit, convert, inUnit, toUnit } from "./units";

export const IMPACT_KINDS = ["energy", "gwp", "adpe", "pe", "wcf"] as const;
export type ImpactKind = (typeof IMPACT_KINDS)[number];

const DEFAULT_UNITS: Record<ImpactKind, Unit> = {
  energy: "kWh",
  gwp: "kgCO2eq",
  adpe: "kgSbeq",
  pe: "MJ",
  wcf: "L",
};

type ScaleStep = { limit: Quantity; unit: Unit };

const THRESHOLDS: Record<ImpactKind, ScaleStep[]> = {
  energy: [
    { limit: { value: 1, unit: "kWh" }, unit: "Wh" },
    { limit: { value: 1, unit: "Wh" }, unit: "mWh" },
  ],
  gwp: [
    { limit: { value: 1, unit: "kgCO2eq" }, unit: "gCO2eq" },
    { limit: { value: 1, unit: "gCO2eq" }, unit: "mgCO2eq" },
  ],
  adpe: [
    { limit: { value: 1, unit: "kgSbeq" }, unit: "gSbeq" },
    { limit: { value: 1, unit: "gSbeq" }, unit: "mgSbeq" },
    { limit: { value: 1, unit: "mgSbeq" }, unit: "µgSbeq" },
  ],
  pe: [{ limit: { value: 1, unit: "MJ" }, unit: "kJ" }],
  wcf: [{ limit: { value: 1, unit: "L" }, unit: "mL" }],
};

const LARGE_SCALE: Record<ImpactKind, ScaleStep> = {
  energy: { limit: { value: 1000, unit: "kWh" }, unit: "MWh" },
  gwp: { limit: { value: 1000, unit: "kgCO2eq" }, unit: "tCO2eq" },
  adpe: { limit: { value: 1000, unit: "kgSbeq" }, unit: "tSbeq" },
  pe: { limit: { value: 1000, unit: "MJ" }, unit: "GJ" },
  wcf: { limit: { value: 1000, unit: "L" }, unit: "kL" },
};

const FLOAT_BUFFER = new DataView(new ArrayBuffer(8));

/**
 * Format a double with exactly `decimals` fractional digits, rounding
 * half-to-even on the exact binary value like Python's `f"{value:.Nf}"`.
 */
function formatFixed(value: number, decimals: number): string {
  FLOAT_BUFFER.setFloat64(0, value, false);
  const high = FLOAT_BUFFER.getUint32(0, false);
  const low = FLOAT_BUFFER.getUint32(4, false);

  const sign = high >>> 31 ? "-" : "";
  const exponentBits = (high >>> 20) & 0x7ff;
  let mantissa = (BigInt(high & 0xfffff) << 32n) | BigInt(low);
  let exponent: number;
  if (exponentBits === 0) {
    exponent = -1074;
  } else {
    mantissa |= 1n << 52n;
    exponent = exponentBits - 1075;
  }

  let numerator = mantissa * 10n ** BigInt(decimals);
  let denominator = 1n;
  if (exponent >= 0) {
    numerator <<= BigInt(exponent);
  } else {
    denominator <<= BigInt(-exponent);
  }

  let digits = numerator / denominator;
  const remainder = numerator % denominator;
  const doubled = remainder * 2n;
  if (doubled > denominator || (doubled === denominator && digits % 2n === 1n)) {
    digits += 1n;
  }

  const text = digits.toString().padStart(decimals + 1, "0");
  if (decimals === 0) {
    return sign + text;
  }
  return `${sign}${text.slice(0, -decimals)}.${text.slice(-decimals)}`;
}

export function formatNumber(value: number, sig = 3): string {
  if (Number.isNaN(value)) {
    return "nan";
  }
  if (value === Infinity) {
    return "inf";
  }
  if (value === -Infinity) {
    return "-inf";
  }
  if (value === 0) {
    return "0";
  }
  const order = Math.floor(Math.log10(Math.abs(value)));
  const decimals = Math.min(Math.max(0, sig - 1 - order), 24);
  const text = formatFixed(value, decimals);
  if (text.includes(".")) {
    return text.replace(/0+$/, "").replace(/\.$/, "");
  }
  return text;
}

function autoScale(value: Quantity, steps: ScaleStep[]): Quantity {
  let current = value;
  for (const step of steps) {
    if (inUnit(current, step.limit.unit) < step.limit.value) {
      current = toUnit(current, step.unit);
    }
  }
  return current;
}

export function formatImpact(
  kind: ImpactKind,
  value: number,
  unit: Unit = DEFAULT_UNITS[kind],
): Quantity {
  let result: Quantity = { value, unit };
  const large = LARGE_SCALE[kind];
  if (inUnit(result, large.limit.unit) >= large.limit.value) {
    result = toUnit(result, large.unit);
  }
  return autoScale(result, THRESHOLDS[kind]);
}

export function formatEnergy(value: number, unit?: Unit): Quantity {
  return formatImpact("energy", value, unit);
}

export function formatGwp(value: number, unit?: Unit): Quantity {
  return formatImpact("gwp", value, unit);
}

export function formatAdpe(value: number, unit?: Unit): Quantity {
  return formatImpact("adpe", value, unit);
}

export function formatPe(value: number, unit?: Unit): Quantity {
  return formatImpact("pe", value, unit);
}

export function formatWcf(value: number, unit?: Unit): Quantity {
  return formatImpact("wcf", value, unit);
}

export type ValueRange = { min: number; max: number; mean?: number };
export type ImpactInput = number | ValueRange;

export type FormattedImpact = Quantity & { min?: number; max?: number };
export type FormattedImpacts = { [K in ImpactKind]: FormattedImpact } & {
  ranges: boolean;
};

export function formatImpacts(
  impacts: Record<ImpactKind, ImpactInput>,
): FormattedImpacts {
  const result = { ranges: false } as FormattedImpacts;

  for (const kind of IMPACT_KINDS) {
    const raw = impacts[kind];
    if (typeof raw === "number") {
      result[kind] = formatImpact(kind, raw);
      continue;
    }

    const mean = raw.mean ?? (raw.min + raw.max) / 2;
    const formatted = formatImpact(kind, mean);
    const min = formatImpact(kind, raw.min);
    const max = formatImpact(kind, raw.max);
    result.ranges = true;
    result[kind] = {
      ...formatted,
      min: convert(min.value, min.unit, formatted.unit),
      max: convert(max.value, max.unit, formatted.unit),
    };
  }

  return result;
}
