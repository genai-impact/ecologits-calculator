import { describe, expect, it } from "vitest";

import {
  duelSummary,
  harmonize,
  impactValues,
  mappingRows,
  roundHalfEven,
  type ImpactValues,
} from "@/lib/comparison/duel";
import type {
  FormattedImpact,
  FormattedImpacts,
  ImpactKind,
} from "@/lib/impacts/format";

function formatted(
  overrides: Partial<Record<ImpactKind, FormattedImpact>> = {},
): FormattedImpacts {
  return {
    ranges: false,
    energy: { value: 1, unit: "kWh" },
    gwp: { value: 1, unit: "kgCO2eq" },
    adpe: { value: 0.001, unit: "kgSbeq" },
    pe: { value: 1, unit: "MJ" },
    wcf: { value: 1, unit: "L" },
    ...overrides,
  };
}

describe("roundHalfEven", () => {
  it.each([
    [2.5, 2],
    [3.5, 4],
    [1.4, 1],
    [1.6, 2],
    [-0.5, 0],
  ])("rounds %s to %s", (value, expected) => {
    expect(roundHalfEven(value)).toBe(expected);
  });
});

describe("harmonize", () => {
  it("uses the unit of the largest mean", () => {
    const [a, b] = harmonize(
      { mean: 500, min: 400, max: 600, unit: "Wh" },
      { mean: 2, min: 1, max: 3, unit: "kWh" },
    );
    expect(a.unit).toBe("kWh");
    expect(a.mean).toBeCloseTo(0.5);
    expect(b.mean).toBe(2);
  });

  it("keeps the first unit when magnitudes are equal", () => {
    const [a, b] = harmonize(
      { mean: 1, min: 1, max: 1, unit: "kWh" },
      { mean: 1000, min: 1000, max: 1000, unit: "Wh" },
    );
    expect(a.unit).toBe("kWh");
    expect(b.unit).toBe("kWh");
    expect(b.mean).toBe(1);
  });
});

describe("impactValues", () => {
  it("falls back to the mean when there is no range", () => {
    expect(impactValues(formatted(), "Electricity")).toEqual({
      mean: 1,
      min: 1,
      max: 1,
      unit: "kWh",
    });
  });

  it("keeps the range when present", () => {
    const impacts = formatted({
      gwp: { value: 5, unit: "kgCO2eq", min: 3, max: 7 },
    });
    expect(impactValues(impacts, "Carbon Footprint")).toEqual({
      mean: 5,
      min: 3,
      max: 7,
      unit: "kgCO2eq",
    });
  });
});

describe("duelSummary", () => {
  const values = (mean: number): ImpactValues => ({
    mean,
    min: mean,
    max: mean,
    unit: "kWh",
  });

  it("detects nearly identical values", () => {
    const summary = duelSummary(
      "Anthropic — A",
      "OpenAI — B",
      "Electricity",
      values(1),
      values(1.004),
    );
    expect(summary.kind).toBe("identical");
  });

  it("reports a percentage when A is larger under 2x", () => {
    const summary = duelSummary(
      "Anthropic — A",
      "OpenAI — B",
      "Electricity",
      values(1.5),
      values(1),
    );
    expect(summary).toMatchObject({ kind: "duel", badge: "+50%" });
    if (summary.kind === "duel") {
      expect(summary.html).toContain("<b>A</b> from Anthropic uses 50% more energy");
    }
  });

  it("reports a ratio at or above 2x", () => {
    const summary = duelSummary(
      "Anthropic — A",
      "OpenAI — B",
      "Electricity",
      values(3),
      values(1),
    );
    expect(summary).toMatchObject({ kind: "duel", badge: "3×" });
    if (summary.kind === "duel") {
      expect(summary.html).toContain("uses 3× more energy");
    }
  });

  it("reports the smaller model as a percentage less", () => {
    const summary = duelSummary(
      "Anthropic — A",
      "OpenAI — B",
      "Electricity",
      values(1),
      values(1.5),
    );
    expect(summary).toMatchObject({ kind: "duel", badge: "-33%" });
  });

  it("reports the smaller model as a ratio less", () => {
    const summary = duelSummary(
      "Anthropic — A",
      "OpenAI — B",
      "Electricity",
      values(1),
      values(3),
    );
    expect(summary).toMatchObject({ kind: "duel", badge: "3×" });
    if (summary.kind === "duel") {
      expect(summary.html).toContain("uses 3× less energy");
    }
  });

  it("refuses to compare zero values", () => {
    expect(
      duelSummary("A", "B", "Electricity", values(0), values(1)).kind,
    ).toBe("unavailable");
  });

  it("escapes catalog labels", () => {
    const summary = duelSummary(
      "Anthropic — <script>",
      "OpenAI — B",
      "Electricity",
      values(2),
      values(1),
    );
    if (summary.kind === "duel") {
      expect(summary.html).toContain("&lt;script&gt;");
      expect(summary.html).not.toContain("<script>");
    }
  });
});

describe("mappingRows", () => {
  it("converts to the unit of the largest mean and sorts ascending", () => {
    const result = mappingRows(
      [
        { label: "A", impacts: formatted({ energy: { value: 1, unit: "kWh" } }) },
        {
          label: "B",
          impacts: formatted({ energy: { value: 500, unit: "Wh" } }),
        },
        {
          label: "C",
          impacts: formatted({ energy: { value: 2, unit: "MWh" } }),
        },
      ],
      "Electricity",
    );

    expect(result?.unit).toBe("MWh");
    expect(result?.rows.map((row) => row.label)).toEqual(["B", "A", "C"]);
    expect(result?.rows.map((row) => row.mean)).toEqual([0.0005, 0.001, 2]);
  });

  it("returns null without entries", () => {
    expect(mappingRows([], "Electricity")).toBeNull();
  });
});
