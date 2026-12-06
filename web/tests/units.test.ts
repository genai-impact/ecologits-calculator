import { describe, expect, it } from "vitest";

import { convert, inUnit, toUnit } from "@/lib/impacts/units";

describe("convert", () => {
  it("returns the value unchanged within the same unit", () => {
    expect(convert(1000, "MJ", "MJ")).toBe(1000);
  });

  it("converts inside a family", () => {
    expect(convert(1, "kWh", "Wh")).toBe(1000);
    expect(convert(3600, "kJ", "kWh")).toBe(1);
    expect(convert(1, "kgCO2eq", "mgCO2eq")).toBe(1e6);
    expect(convert(1, "h", "min")).toBe(60);
  });

  it("rejects units from different families", () => {
    expect(() => convert(1, "kWh", "km")).toThrow(/different unit families/);
  });
});

describe("toUnit / inUnit", () => {
  it("round-trips a quantity", () => {
    const quantity = toUnit({ value: 0.5, unit: "kgCO2eq" }, "gCO2eq");
    expect(quantity).toEqual({ value: 500, unit: "gCO2eq" });
    expect(inUnit(quantity, "kgCO2eq")).toBe(0.5);
  });
});
