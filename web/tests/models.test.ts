import { describe, expect, it } from "vitest";

import { PROVIDER_LABELS, loadMainModels, loadModelAliases } from "@/lib/models/aliases";
import {
  buildCatalog,
  type CatalogModel,
  getRawModelNames,
  type ModelRow,
} from "@/lib/models/catalog";
import { cleanModelName } from "@/lib/models/clean";

import golden from "./fixtures/golden.json";

const catalog = golden.models;
const models = catalog.models as unknown as CatalogModel[];

type GoldenRow = {
  provider: string;
  provider_clean: string;
  name: string;
  name_clean: string;
  total_parameters: ModelRow["totalParameters"];
  active_parameters: ModelRow["activeParameters"];
  tps: ModelRow["tps"];
  ttft: ModelRow["ttft"];
};

const mainRows = catalog.mainRows as unknown as GoldenRow[];
const allRows = catalog.allRows as unknown as GoldenRow[];

function toRow(goldenRow: GoldenRow): ModelRow {
  return {
    provider: goldenRow.provider,
    providerClean: goldenRow.provider_clean,
    name: goldenRow.name,
    nameClean: goldenRow.name_clean,
    totalParameters: goldenRow.total_parameters,
    activeParameters: goldenRow.active_parameters,
    tps: goldenRow.tps,
    ttft: goldenRow.ttft,
  };
}

describe("loadMainModels", () => {
  it("returns the main model names in display order", () => {
    expect(loadMainModels()).toEqual(catalog.mainModels);
  });
});

describe("loadModelAliases", () => {
  it("returns the alias map", () => {
    expect(loadModelAliases()).toEqual(catalog.aliases);
  });
});

describe("PROVIDER_LABELS", () => {
  it("matches the Python display labels", () => {
    expect(PROVIDER_LABELS).toEqual(catalog.providerLabels);
  });
});

describe("cleanModelName", () => {
  it.each(
    [...catalog.cleanModelNames, ...catalog.cleanModelNameSynthetic].map(
      (c) => [c.input, c.expected] as const,
    ),
  )("%j -> %j", (input, expected) => {
    expect(cleanModelName(input)).toBe(expected);
  });
});

describe("buildCatalog", () => {
  it("matches the Python main-model catalog", () => {
    const rows = buildCatalog(models, {
      filterMain: true,
      mainModels: catalog.mainModels,
      aliases: catalog.aliases,
    });
    expect(rows).toEqual(mainRows.map(toRow));
  });

  it("matches the Python unfiltered catalog", () => {
    const rows = buildCatalog(models, { filterMain: false, aliases: catalog.aliases });
    expect(rows).toEqual(allRows.map(toRow));
  });

  it("skips models with an unknown architecture type", () => {
    const rows = buildCatalog(
      [{ ...models[0], name: "unknown", architecture: { type: "sparse", parameters: 1 } }],
      { filterMain: false, aliases: {} },
    );
    expect(rows).toEqual([]);
  });

  it("falls back to the raw provider name when unlabeled", () => {
    const rows = buildCatalog(
      [
        {
          ...models[0],
          name: "unlabeled",
          provider: "huggingface_hub",
        },
      ],
      { filterMain: false, aliases: {} },
    );
    expect(rows[0].providerClean).toBe("huggingface_hub");
  });
});

describe("getRawModelNames", () => {
  const rows = buildCatalog(models, {
    filterMain: true,
    mainModels: catalog.mainModels,
    aliases: catalog.aliases,
  });

  it.each(
    catalog.lookupSamples.map(
      (sample) => [sample.provider_clean, sample.model_clean, sample.expected] as const,
    ),
  )("%s / %s", (providerClean, modelClean, expected) => {
    expect(getRawModelNames(rows, providerClean, modelClean)).toEqual(expected);
  });
});
