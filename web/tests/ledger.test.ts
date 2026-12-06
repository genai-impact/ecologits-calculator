import { describe, expect, it } from "vitest";

import { formatImpacts } from "@/lib/impacts/format";
import {
  barGeometry,
  compositionPercent,
  scaleImpact,
  scaleImpacts,
} from "@/lib/impacts/ledger";

const IMPACTS = formatImpacts({
  energy: { min: 1, max: 2 },
  gwp: { min: 1, max: 2 },
  adpe: { min: 1, max: 2 },
  pe: { min: 1, max: 2 },
  wcf: { min: 1, max: 2 },
});

describe("scaleImpact", () => {
  it("scales the mean and its range in one unit", () => {
    const scaled = scaleImpact("energy", IMPACTS.energy, 2);

    expect(scaled.value).toBeCloseTo(IMPACTS.energy.value * 2);
    expect(scaled.min).toBeCloseTo((IMPACTS.energy.min ?? 0) * 2);
    expect(scaled.max).toBeCloseTo((IMPACTS.energy.max ?? 0) * 2);
  });

  it("keeps the unit consistent across mean, min and max", () => {
    const scaled = scaleImpact("energy", IMPACTS.energy, 1e6);

    expect(scaled.unit).not.toBe(IMPACTS.energy.unit);
    expect(scaled.min).toBeLessThan(scaled.value);
    expect(scaled.value).toBeLessThan(scaled.max ?? Infinity);
  });
});

describe("scaleImpacts", () => {
  it("scales every criterion", () => {
    const scaled = scaleImpacts(IMPACTS, 10);

    expect(scaled.gwp.value).toBeCloseTo(IMPACTS.gwp.value * 10);
    expect(scaled.wcf.value).toBeCloseTo(IMPACTS.wcf.value * 10);
    expect(scaled.ranges).toBe(true);
  });
});

describe("barGeometry", () => {
  it("places the band on the track", () => {
    const geometry = barGeometry({ value: 10, unit: "kWh", min: 5, max: 20 });

    expect(geometry).toEqual({ left: 25, width: 75, dot: 50 });
  });

  it("never overflows the track", () => {
    const geometry = barGeometry({ value: 10, unit: "kWh", min: -5, max: 40 });

    expect(geometry.left).toBe(0);
    expect(geometry.dot).toBeGreaterThanOrEqual(0);
    expect(geometry.dot).toBeLessThanOrEqual(100);
  });
});

describe("compositionPercent", () => {
  it("returns the usage share of the total", () => {
    const percent = compositionPercent(
      { value: { min: 1, max: 1 }, unit: "kgCO2eq" },
      { value: { min: 3, max: 3 }, unit: "kgCO2eq" },
    );

    expect(percent).toBe(25);
  });

  it("converts the embodied value to the usage unit", () => {
    const percent = compositionPercent(
      { value: { min: 1, max: 1 }, unit: "kgCO2eq" },
      { value: { min: 1000, max: 1000 }, unit: "gCO2eq" },
    );

    expect(percent).toBe(50);
  });

  it("accepts scalar intervals", () => {
    const percent = compositionPercent(
      { value: 1, unit: "kgCO2eq" },
      { value: 1, unit: "kgCO2eq" },
    );

    expect(percent).toBe(50);
  });
});
