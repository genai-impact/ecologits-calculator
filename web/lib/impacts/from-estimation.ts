/** Adapt an API estimation to the input shape of `formatImpacts`. */

import type { EstimationImpacts } from "@/lib/api/client";

import type { ImpactInput, ImpactKind } from "./format";

export function toImpactInput(
  impacts: EstimationImpacts,
): Record<ImpactKind, ImpactInput> {
  const range = (value: number | { min: number; max: number }) =>
    typeof value === "number" ? value : { min: value.min, max: value.max };
  return {
    energy: range(impacts.energy.value),
    gwp: range(impacts.gwp.value),
    adpe: range(impacts.adpe.value),
    pe: range(impacts.pe.value),
    wcf: range(impacts.wcf.value),
  };
}
