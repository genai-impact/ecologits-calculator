import { describe, expect, it } from "vitest";

import { buildEquivalentCards } from "@/lib/impacts/equivalent-cards";
import type { FormattedImpact, ImpactKind } from "@/lib/impacts/format";

function impacts(overrides: Partial<Record<ImpactKind, FormattedImpact>>) {
  const base: Record<ImpactKind, FormattedImpact> = {
    energy: { value: 1, unit: "kWh" },
    gwp: { value: 1, unit: "kgCO2eq" },
    adpe: { value: 0.001, unit: "kgSbeq" },
    pe: { value: 1, unit: "MJ" },
    wcf: { value: 1, unit: "L" },
  };
  return { ...base, ...overrides };
}

// Expected strings come from the Python display functions with the same inputs.
describe("buildEquivalentCards at scale", () => {
  it("returns the four at-scale cards", () => {
    const cards = buildEquivalentCards(impacts({}), "at_scale");

    expect(cards.map((card) => card.title)).toEqual([
      "Nuclear power plants",
      "Paris ↔ NYC",
      "Olympic pools",
      "Iphones",
    ]);
    expect(cards.map((card) => card.value)).toEqual([
      "4",
      "164,971",
      "11,680",
      "14,600,000,000",
    ]);
    expect(cards.map((card) => card.subtext)).toEqual([
      "yearly energy production",
      "based on GHG emissions",
      "based on water use",
      "based on metals & minerals use",
    ]);
  });

  it("switches to wind turbines below the nuclear threshold", () => {
    const [energy] = buildEquivalentCards(
      impacts({ energy: { value: 0.001, unit: "kWh" } }),
      "at_scale",
    );
    expect(energy).toMatchObject({ title: "Wind turbines", value: "6" });
  });

  it("uses the last card slot for ADPe", () => {
    expect(buildEquivalentCards(impacts({}), "at_scale")).toHaveLength(4);
  });
});

describe("buildEquivalentCards per unit", () => {
  it("returns three cards", () => {
    expect(buildEquivalentCards(impacts({}), "unit")).toHaveLength(3);
  });

  it("formats the EV distance from a scaled energy value", () => {
    const [energy] = buildEquivalentCards(
      impacts({ energy: { value: 500, unit: "Wh" } }),
      "unit",
    );
    expect(energy).toMatchObject({ value: "2.9", unit: "km" });
  });

  it("formats the thermic vehicle distance", () => {
    const [, ghg] = buildEquivalentCards(impacts({}), "unit");
    expect(ghg).toMatchObject({ value: "7.0", unit: "km" });
  });

  it("formats rain drops", () => {
    const [, , water] = buildEquivalentCards(impacts({}), "unit");
    expect(water).toMatchObject({ value: "20,000" });
  });
});
