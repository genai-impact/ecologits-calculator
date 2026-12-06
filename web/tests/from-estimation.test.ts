import { describe, expect, it } from "vitest";

import type { EstimationImpacts } from "@/lib/api/client";
import { toImpactInput } from "@/lib/impacts/from-estimation";

function interval(value: number | { min: number; max: number }) {
  return { type: "impact", name: "Impact", value, unit: "kWh" };
}

const impacts = {
  energy: interval(0.5),
  gwp: interval({ min: 1, max: 3 }),
  adpe: interval(2),
  pe: interval(3),
  wcf: interval(4),
  usage: null,
  embodied: null,
  warnings: null,
  errors: null,
} as unknown as EstimationImpacts;

describe("toImpactInput", () => {
  it("keeps scalar impacts as numbers", () => {
    expect(toImpactInput(impacts).energy).toBe(0.5);
  });

  it("keeps ranged impacts as min/max objects", () => {
    expect(toImpactInput(impacts).gwp).toEqual({ min: 1, max: 3 });
  });
});
