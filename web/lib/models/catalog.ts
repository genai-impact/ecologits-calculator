/**
 * Model catalog assembly, ported from `src/repositories/models.py`.
 *
 * Input is the raw model metadata of the EcoLogits API; output is the flat row
 * shape consumed by selectors and tables.
 */

import { loadMainModels, loadModelAliases, PROVIDER_LABELS } from "./aliases";
import { cleanModelName } from "./clean";

export type NumberRange = { min: number; max: number };
export type NumberOrRange = number | NumberRange;
export type ArchitectureParameters =
  | NumberOrRange
  | { total: NumberOrRange; active: NumberOrRange };

export type CatalogModel = {
  provider: string;
  name: string;
  architecture: {
    type: string;
    parameters: ArchitectureParameters;
  };
  deployment?: {
    tps?: NumberOrRange | null;
    ttft?: NumberOrRange | null;
  };
};

export type ModelRow = {
  provider: string;
  providerClean: string;
  name: string;
  nameClean: string;
  totalParameters: NumberOrRange;
  activeParameters: NumberOrRange;
  tps: NumberOrRange | null;
  ttft: NumberOrRange | null;
};

type CatalogOptions = {
  filterMain?: boolean;
  mainModels?: string[];
  aliases?: Record<string, string>;
};

function isMoeParameters(
  parameters: ArchitectureParameters,
): parameters is { total: NumberOrRange; active: NumberOrRange } {
  return (
    typeof parameters === "object" &&
    parameters !== null &&
    "total" in parameters &&
    "active" in parameters
  );
}

export function buildCatalog(
  models: CatalogModel[],
  options: CatalogOptions = {},
): ModelRow[] {
  const {
    filterMain = true,
    mainModels = loadMainModels(),
    aliases = loadModelAliases(),
  } = options;

  const mainSet = new Set(mainModels);
  const order = new Map(mainModels.map((name, index) => [name, index]));
  const rows: ModelRow[] = [];

  for (const model of models) {
    if (filterMain && !mainSet.has(model.name)) {
      continue;
    }

    let totalParameters: NumberOrRange;
    let activeParameters: NumberOrRange;

    if (model.architecture.type === "dense") {
      totalParameters = model.architecture.parameters as NumberOrRange;
      activeParameters = totalParameters;
    } else if (model.architecture.type === "moe") {
      const parameters = model.architecture.parameters;
      if (isMoeParameters(parameters)) {
        totalParameters = parameters.total;
        activeParameters = parameters.active;
      } else {
        totalParameters = parameters as NumberOrRange;
        activeParameters = totalParameters;
      }
    } else {
      continue;
    }

    rows.push({
      provider: model.provider,
      providerClean: PROVIDER_LABELS[model.provider] ?? model.provider,
      name: model.name,
      nameClean: aliases[model.name] ?? cleanModelName(model.name),
      totalParameters,
      activeParameters,
      tps: model.deployment?.tps ?? null,
      ttft: model.deployment?.ttft ?? null,
    });
  }

  if (filterMain) {
    rows.sort(
      (a, b) => (order.get(a.name) ?? 0) - (order.get(b.name) ?? 0),
    );
  }

  return rows;
}

/** Raw (provider, model) names for a clean provider + clean model pair. */
export function getRawModelNames(
  rows: ModelRow[],
  providerClean: string,
  modelClean: string,
): [string, string] | null {
  const row = rows.find(
    (candidate) =>
      candidate.providerClean === providerClean &&
      candidate.nameClean === modelClean,
  );
  return row ? [row.provider, row.name] : null;
}
