import { describe, expect, it } from "vitest";

import {
  formatAdpe,
  type FormattedImpact,
  formatEnergy,
  formatGwp,
  formatImpact,
  formatImpacts,
  type ImpactInput,
  type ImpactKind,
  formatNumber,
  formatPe,
  formatWcf,
} from "@/lib/impacts/format";
import type { Unit } from "@/lib/impacts/units";

import golden from "./fixtures/golden.json";

type GoldenQuantity = { value: number; unit: string };

function expectQuantity(actual: { value: number; unit: string }, expected: GoldenQuantity) {
  expect(actual.unit).toBe(expected.unit);
  expect(actual.value).toBeCloseTo(expected.value, 12);
}

describe("formatNumber", () => {
  it.each(golden.formatNumber.map((c) => [c.value, c.sig, c.expected] as const))(
    "formats %s with %s significant digits as %s",
    (value, sig, expected) => {
      expect(formatNumber(value, sig)).toBe(expected);
    },
  );

  it("renders non-finite values like Python", () => {
    expect(formatNumber(Number.NaN)).toBe("nan");
    expect(formatNumber(Number.POSITIVE_INFINITY)).toBe("inf");
    expect(formatNumber(Number.NEGATIVE_INFINITY)).toBe("-inf");
  });
});

const FORMATTERS = {
  energy: formatEnergy,
  gwp: formatGwp,
  adpe: formatAdpe,
  pe: formatPe,
  wcf: formatWcf,
} as const;

describe("formatImpact unit scaling", () => {
  for (const kind of Object.keys(FORMATTERS) as ImpactKind[]) {
    it.each(
      golden.formatUnits[kind].map(
        (c) => [c.value, c.unit as Unit | null, c.expected] as const,
      ),
    )("%s: %s in %s", (value, unit, expected) => {
      expectQuantity(FORMATTERS[kind](value, unit ?? undefined), expected);
    });
  }
});

function expectFormattedImpact(actual: FormattedImpact, expected: GoldenQuantity) {
  expect(actual.unit).toBe(expected.unit);
  expect(actual.value).toBeCloseTo(expected.value, 12);
}

describe("formatImpacts", () => {
  const kinds: ImpactKind[] = ["energy", "gwp", "adpe", "pe", "wcf"];

  it.each(golden.formatImpacts.map((row, index) => [index, row] as const))(
    "matches golden case %s",
    (_index, row) => {
      const input = row.input as Record<ImpactKind, ImpactInput>;

      const formatted = formatImpacts(input);
      expect(formatted.ranges).toBe(row.ranges);

      for (const kind of kinds) {
        expectFormattedImpact(
          formatted[kind],
          (row as unknown as Record<ImpactKind, GoldenQuantity>)[kind],
        );
        if (row.ranges) {
          const min = (row as unknown as Record<string, GoldenQuantity>)[`${kind}_min`];
          const max = (row as unknown as Record<string, GoldenQuantity>)[`${kind}_max`];
          expect(formatted[kind].min).toBeCloseTo(min.value, 12);
          expect(formatted[kind].max).toBeCloseTo(max.value, 12);
        } else {
          expect(formatted[kind].min).toBeUndefined();
          expect(formatted[kind].max).toBeUndefined();
        }
      }
    },
  );
});

describe("formatImpact", () => {
  it("defaults to the family base unit", () => {
    expect(formatImpact("energy", 5)).toEqual({ value: 5, unit: "kWh" });
    expect(formatImpact("gwp", 5)).toEqual({ value: 5, unit: "kgCO2eq" });
    expect(formatImpact("adpe", 5)).toEqual({ value: 5, unit: "kgSbeq" });
    expect(formatImpact("pe", 5)).toEqual({ value: 5, unit: "MJ" });
    expect(formatImpact("wcf", 5)).toEqual({ value: 5, unit: "L" });
  });

  it("uses the range mean when given one", () => {
    const formatted = formatImpacts({
      energy: { min: 1, max: 3, mean: 10 },
      gwp: 0,
      adpe: 0,
      pe: 0,
      wcf: 0,
    });
    expect(formatted.energy.value).toBe(10);
  });
});
