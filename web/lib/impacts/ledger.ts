/**
 * Display helpers for the calculator ledger: scale a formatted impact to a
 * usage scenario, place its uncertainty band on a bar, and split an impact
 * between usage and embodied hardware.
 */

import {
  type FormattedImpact,
  type FormattedImpacts,
  IMPACT_KINDS,
  type ImpactKind,
  formatImpact,
} from "./format";
import { UNITS, type Unit, convert } from "./units";

export type Interval = {
  value: number | { min: number; max: number };
  unit: string;
};

export type BarGeometry = { left: number; width: number; dot: number };

export function scaleImpact(
  kind: ImpactKind,
  impact: FormattedImpact,
  factor: number,
): FormattedImpact {
  if (factor === 1) {
    return impact;
  }

  const scaled = formatImpact(kind, impact.value * factor, impact.unit);
  if (impact.min === undefined || impact.max === undefined) {
    return scaled;
  }

  const min = formatImpact(kind, impact.min * factor, impact.unit);
  const max = formatImpact(kind, impact.max * factor, impact.unit);
  return {
    ...scaled,
    min: convert(min.value, min.unit, scaled.unit),
    max: convert(max.value, max.unit, scaled.unit),
  };
}

export function scaleImpacts(
  impacts: FormattedImpacts,
  factor: number,
): FormattedImpacts {
  const scaled = { ranges: impacts.ranges } as FormattedImpacts;
  for (const kind of IMPACT_KINDS) {
    scaled[kind] = scaleImpact(kind, impacts[kind], factor);
  }
  return scaled;
}

/** Place the value and its min/max band on a 0–100 % track. */
export function barGeometry(impact: FormattedImpact, spread = 1.6): BarGeometry {
  const value = impact.value;
  const min = impact.min ?? value * 0.9;
  const max = impact.max ?? value * 1.1;
  const domain = Math.max(value * spread, max, 1e-12);
  const clamp = (n: number) => Math.min(100, Math.max(0, n));

  return {
    left: clamp((min / domain) * 100),
    width: clamp(((max - min) / domain) * 100),
    dot: clamp((value / domain) * 100),
  };
}

export function meanInterval(interval: Interval): number {
  return typeof interval.value === "number"
    ? interval.value
    : (interval.value.min + interval.value.max) / 2;
}

/** Percentage of the total impact that comes from running the model. */
export function compositionPercent(
  usage: Interval,
  embodied: Interval,
): number {
  const usageUnit = usage.unit as Unit;
  const embodiedUnit = embodied.unit as Unit;
  if (!(usageUnit in UNITS) || !(embodiedUnit in UNITS)) {
    return 0;
  }
  if (UNITS[usageUnit].family !== UNITS[embodiedUnit].family) {
    return 0;
  }

  const use = meanInterval(usage);
  const build = convert(meanInterval(embodied), embodiedUnit, usageUnit);
  const total = use + build;
  return total > 0 ? (use / total) * 100 : 0;
}
