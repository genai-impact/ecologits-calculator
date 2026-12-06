import { describe, expect, it } from "vitest";

import {
  formatAdpeEqIphone,
  formatAdpeEqNvidia,
  formatEnergyEqElectricVehicle,
  formatEnergyEqElectricityConsumptionIreland,
  formatEnergyEqElectricityProduction,
  formatEnergyEqPhysicalActivity,
  formatGwpEqAirplaneParisNyc,
  formatGwpEqStreaming,
  formatGwpEqVehicle,
  formatWueEqDrops,
  formatWueEqPints,
  formatWueEqPools,
} from "@/lib/impacts/equivalences";
import { type Quantity, type Unit, quantity } from "@/lib/impacts/units";

import golden from "./fixtures/golden.json";

type GoldenQuantity = { value: number; unit: string };

function expectRelative(actual: number, expected: number) {
  if (expected === 0) {
    expect(actual).toBe(0);
    return;
  }
  expect(Math.abs(actual - expected) / Math.abs(expected)).toBeLessThan(1e-12);
}

function expectQuantity(actual: Quantity, expected: GoldenQuantity) {
  expect(actual.unit).toBe(expected.unit);
  expectRelative(actual.value, expected.value);
}

const CASES = golden.equivalences;

describe("formatEnergyEqPhysicalActivity", () => {
  it.each(CASES.physical_activity.map((c) => [c.value, c.unit, c.expected] as const))(
    "%s %s",
    (value, unit, expected) => {
      const result = formatEnergyEqPhysicalActivity(quantity(value, unit as Unit));
      expect(result.activity).toBe(expected.activity);
      expectQuantity(result.distance, expected.distance);
    },
  );
});

describe("formatEnergyEqElectricVehicle", () => {
  it.each(CASES.electric_vehicle.map((c) => [c.value, c.unit, c.expected] as const))(
    "%s %s",
    (value, unit, expected) => {
      expectQuantity(formatEnergyEqElectricVehicle(quantity(value, unit as Unit)), expected);
    },
  );
});

describe("formatEnergyEqElectricityProduction", () => {
  it.each(
    CASES.electricity_production.map((c) => [c.value, c.unit, c.expected] as const),
  )("%s %s", (value, unit, expected) => {
    const result = formatEnergyEqElectricityProduction(quantity(value, unit as Unit));
    expect(result.source).toBe(expected.source);
    expectRelative(result.count, expected.count);
  });
});

describe("formatEnergyEqElectricityConsumptionIreland", () => {
  it.each(
    CASES.electricity_consumption_ireland.map(
      (c) => [c.value, c.unit, c.expected.value] as const,
    ),
  )("%s %s", (value, unit, expected) => {
    expectRelative(
      formatEnergyEqElectricityConsumptionIreland(quantity(value, unit as Unit)),
      expected,
    );
  });
});

describe("formatGwpEqStreaming", () => {
  it.each(CASES.streaming.map((c) => [c.value, c.unit, c.expected] as const))(
    "%s %s",
    (value, unit, expected) => {
      expectQuantity(formatGwpEqStreaming(quantity(value, unit as Unit)), expected);
    },
  );
});

describe("formatGwpEqVehicle", () => {
  it.each(CASES.vehicle.map((c) => [c.value, c.unit, c.expected] as const))(
    "%s %s",
    (value, unit, expected) => {
      expectQuantity(formatGwpEqVehicle(quantity(value, unit as Unit)), expected);
    },
  );
});

const NUMBER_EQUIVALENTS = {
  airplane_paris_nyc: formatGwpEqAirplaneParisNyc,
  nvidia: formatAdpeEqNvidia,
  iphone: formatAdpeEqIphone,
  pools: formatWueEqPools,
  drops: formatWueEqDrops,
  pints: formatWueEqPints,
} as const;

describe("at-scale equivalences", () => {
  for (const key of Object.keys(NUMBER_EQUIVALENTS) as Array<
    keyof typeof NUMBER_EQUIVALENTS
  >) {
    it.each(CASES[key].map((c) => [c.value, c.unit, c.expected.value] as const))(
      `${key}: %s %s`,
      (value, unit, expected) => {
        expectRelative(NUMBER_EQUIVALENTS[key](quantity(value, unit as Unit)), expected);
      },
    );
  }
});
