import { describe, expect, it } from "vitest";

import {
  CRITERIA,
  ENERGY_ACTIVITY,
  ENVIRONMENTAL_UNITS,
  GLOBAL_STATS,
  TIME_HORIZONS,
  TRANSPORTATION,
} from "@/lib/config/constants";
import { COUNTRY_CODES, formatCountryName } from "@/lib/config/countries";
import { TEXT_SCENARIOS } from "@/lib/config/scenarios";

import golden from "./fixtures/golden.json";

describe("TIME_HORIZONS", () => {
  it("matches the Python constants", () => {
    expect(TIME_HORIZONS).toEqual({ Daily: 1, Weekly: 5, Monthly: 22, Yearly: 260 });
  });
});

describe("equivalence constants", () => {
  it("keeps every value verbatim", () => {
    expect(ENERGY_ACTIVITY).toEqual({ RUNNING_ENERGY_EQ: 294, WALKING_ENERGY_EQ: 196 });
    expect(TRANSPORTATION).toEqual({
      EV_ENERGY_EQ: 0.17,
      THERMIC_VEHICLE_GHG_EQ: 142,
      AIRPLANE_PARIS_NYC_GWP_EQ: 177_000,
    });
    expect(GLOBAL_STATS).toEqual({
      ONE_PERCENT_WORLD_POPULATION: 80_000_000,
      DAYS_IN_YEAR: 365,
    });
    expect(ENVIRONMENTAL_UNITS).toEqual({
      NVIDIA_H100: 8.95,
      OLYMPIC_POOL: 2_500_000,
      WATER_DROP: 0.05,
      BEER_PINT: 0.5,
      IPHONE: 2,
    });
  });
});

describe("formatCountryName", () => {
  it.each(
    golden.countries.formatCountryName.map((c) => [c.code, c.expected] as const),
  )("%j -> %j", (code, expected) => {
    expect(formatCountryName(code)).toBe(expected);
  });

  it("covers every country in the Python list", () => {
    expect(COUNTRY_CODES.map((country) => country.code).sort()).toEqual(
      golden.countries.formatCountryName
        .filter((c) => c.expected !== null)
        .map((c) => c.code)
        .sort(),
    );
  });
});

describe("CRITERIA", () => {
  it("matches the Python labels", () => {
    expect(CRITERIA).toEqual(golden.countries.criteria);
  });
});

describe("TEXT_SCENARIOS", () => {
  it("keeps the five text scenarios and their token counts", () => {
    expect(TEXT_SCENARIOS.map((s) => [s.label, s.outputTokenCount])).toEqual([
      ["✍️ Write an email", 250],
      ["✍️ Small conversation with a chatbot", 400],
      ["✍️ Write a 5-page report", 5000],
      ["✍️ Assist application development", 100000],
      ["✍️ Re-write the Lord Of The Rings trilogy", 500000],
    ]);
    expect(new Set(TEXT_SCENARIOS.map((s) => s.modality))).toEqual(new Set(["text"]));
  });
});
