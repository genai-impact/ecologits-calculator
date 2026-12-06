import { describe, expect, it } from "vitest";

import type { EstimationImpacts } from "@/lib/api/client";
import {
  buildExpertCompanySummary,
  validateRows,
  type ExpertCompanyRow,
} from "@/lib/company-expert";

const row: ExpertCompanyRow = {
  id: 1,
  modelId: "provider\0model",
  tokensPerUser: "50000",
  users: "10",
  location: "WOR",
};

describe("expert company rows", () => {
  it("reports all missing and invalid row fields", () => {
    expect(validateRows([{ ...row, modelId: "", tokensPerUser: "-2", users: "0" }])).toEqual([
      "Row 1: select a model.",
      "Row 1: tokens per user must be a non-negative whole number.",
      "Row 1: users must be a positive whole number.",
    ]);
  });

  it("requires at least one scenario", () => {
    expect(validateRows([])).toEqual(["Add at least one row."]);
  });

  it("groups token counts and sums compatible impact units", () => {
    const interval = (value: number, unit: string) => ({
      type: "impact",
      name: "impact",
      value,
      unit,
    });
    const impacts = {
      energy: interval(0.5, "kWh"),
      gwp: interval(1000, "gCO2eq"),
      adpe: interval(1, "kgSbeq"),
      pe: interval(3.6, "MJ"),
      wcf: interval(500, "mL"),
      usage: null,
      embodied: null,
      warnings: null,
      errors: null,
    } as EstimationImpacts;
    const input = {
      row,
      provider: "Provider",
      model: "Model",
      locationName: "World",
      outputTokens: 500_000,
      impacts,
    };

    expect(buildExpertCompanySummary([input, { ...input, outputTokens: 20 }])).toEqual([
      {
        provider: "Provider",
        model: "Model",
        location: "World",
        tokens: 500_020,
        impacts: {
          energy: "1 kWh",
          gwp: "2 kgCO2eq",
          adpe: "2 kgSbeq",
          pe: "7.2 MJ",
          wcf: "1 L",
        },
      },
    ]);
  });

  it("does not present partial impacts when any grouped request fails", () => {
    const failed = {
      row,
      provider: "Provider",
      model: "Model",
      locationName: "World",
      outputTokens: 50,
    };
    expect(buildExpertCompanySummary([failed])).toEqual([
      {
        provider: "Provider",
        model: "Model",
        location: "World",
        tokens: 50,
        impacts: {},
      },
    ]);
  });

  it("adds overall totals when scenarios use different groups", () => {
    const emptyImpacts = {
      energy: { type: "impact", name: "energy", value: 1, unit: "kWh" },
      gwp: { type: "impact", name: "gwp", value: 1, unit: "kgCO2eq" },
      adpe: { type: "impact", name: "adpe", value: 1, unit: "kgSbeq" },
      pe: { type: "impact", name: "pe", value: 1, unit: "MJ" },
      wcf: { type: "impact", name: "wcf", value: 1, unit: "L" },
      usage: null,
      embodied: null,
      warnings: null,
      errors: null,
    } as EstimationImpacts;
    const base = {
      row,
      provider: "Provider",
      model: "Model",
      locationName: "World",
      outputTokens: 10,
      impacts: emptyImpacts,
    };
    const result = buildExpertCompanySummary([
      base,
      { ...base, locationName: "France" },
    ]);

    expect(result.at(-1)).toEqual({
      provider: "All scenarios",
      model: "—",
      location: "—",
      tokens: 20,
      impacts: {
        energy: "2 kWh",
        gwp: "2 kgCO2eq",
        adpe: "2 kgSbeq",
        pe: "2 MJ",
        wcf: "2 L",
      },
    });
  });
});
