/** Display labels and aliases for the model catalog. */

import modelsRecent from "@/data/models_recent.json";

type ModelsRecentFile = {
  last_updated?: string;
  models?: Array<{ provider?: string; name?: string; alias?: string }>;
};

const MODELS_RECENT = modelsRecent as ModelsRecentFile;

export const PROVIDER_LABELS: Record<string, string> = {
  anthropic: "Anthropic",
  cohere: "Cohere",
  google_genai: "Google",
  mistralai: "Mistral AI",
  openai: "OpenAI",
};

/** Main model names, in display order. */
export function loadMainModels(): string[] {
  return (MODELS_RECENT.models ?? [])
    .map((model) => model.name)
    .filter((name): name is string => typeof name === "string");
}

/** Raw model name -> display alias, for entries that define one. */
export function loadModelAliases(): Record<string, string> {
  const aliases: Record<string, string> = {};
  for (const model of MODELS_RECENT.models ?? []) {
    if (model.name && typeof model.alias === "string" && model.alias.trim()) {
      aliases[model.name] = model.alias.trim();
    }
  }
  return aliases;
}
