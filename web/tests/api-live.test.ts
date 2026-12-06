import { describe, expect, it } from "vitest";

import modelsRecent from "@/data/models_recent.json";
import { fetchCatalog } from "@/lib/api/client";
import { buildCatalog } from "@/lib/models/catalog";

/**
 * Opt-in network tests: `RUN_API_TESTS=1 pnpm test`.
 * `RUN_API_TESTS=strict` also asserts the deployed API is not behind
 * models_recent.json.
 */
const RUN_API_TESTS = process.env.RUN_API_TESTS;
const STRICT = RUN_API_TESTS === "strict";

const recentNames = modelsRecent.models.map((model) => model.name);

describe.skipIf(!RUN_API_TESTS)("live EcoLogits API catalog", () => {
  it("joins into main models, in models_recent order, with aliases", async () => {
    const rows = buildCatalog(await fetchCatalog());

    const expected = recentNames.filter((name) =>
      rows.some((row) => row.name === name),
    );
    expect(rows.map((row) => row.name)).toEqual(expected);
    expect(rows.length).toBeGreaterThan(0);

    for (const row of rows) {
      const entry = modelsRecent.models.find((model) => model.name === row.name);
      expect(row.nameClean).toBe(entry?.alias ?? row.nameClean);
    }
  });

  it.skipIf(!STRICT)("contains every model listed in models_recent.json", async () => {
    const apiNames = new Set((await fetchCatalog()).map((model) => model.name));
    const missing = recentNames.filter((name) => !apiNames.has(name));

    expect(
      missing,
      `models_recent.json is ahead of the deployed API: ${missing.join(", ")}`,
    ).toEqual([]);
  });
});
