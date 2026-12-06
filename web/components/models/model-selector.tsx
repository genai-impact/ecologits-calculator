"use client";

import { useMemo } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ModelRow } from "@/lib/models/catalog";

/** Default picks, matching `render_model_selector` in the Streamlit app. */
export const DEFAULT_PROVIDER = "Anthropic";
export const DEFAULT_MODEL = "Claude sonnet 4 6";

export function providerOptions(rows: ModelRow[]): string[] {
  return [...new Set(rows.map((row) => row.providerClean))].sort();
}

export function modelOptions(rows: ModelRow[], provider: string): string[] {
  return [
    ...new Set(
      rows
        .filter((row) => row.providerClean === provider)
        .map((row) => row.nameClean),
    ),
  ];
}

export function defaultSelection(rows: ModelRow[]): {
  provider: string;
  model: string;
} {
  const providers = providerOptions(rows);
  const provider = providers.includes(DEFAULT_PROVIDER)
    ? DEFAULT_PROVIDER
    : (providers[0] ?? "");
  const models = modelOptions(rows, provider);
  const model = models.includes(DEFAULT_MODEL) ? DEFAULT_MODEL : (models[0] ?? "");
  return { provider, model };
}

type ModelSelectorProps = {
  rows: ModelRow[];
  provider: string;
  model: string;
  onChange: (selection: { provider: string; model: string }) => void;
};

export function ModelSelector({
  rows,
  provider,
  model,
  onChange,
}: ModelSelectorProps) {
  const providers = useMemo(() => providerOptions(rows), [rows]);
  const models = useMemo(() => modelOptions(rows, provider), [rows, provider]);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="grid gap-2">
        <label htmlFor="provider" className="text-sm font-medium text-forest">
          Provider
        </label>
        <Select
          value={provider}
          onValueChange={(value) =>
            onChange({ provider: value, model: modelOptions(rows, value)[0] ?? "" })
          }
        >
          <SelectTrigger id="provider" className="w-full">
            <SelectValue placeholder="Select a provider" />
          </SelectTrigger>
          <SelectContent>
            {providers.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2">
        <label htmlFor="model" className="text-sm font-medium text-forest">
          Model
        </label>
        <Select
          value={model}
          onValueChange={(value) => onChange({ provider, model: value })}
        >
          <SelectTrigger id="model" className="w-full">
            <SelectValue placeholder="Select a model" />
          </SelectTrigger>
          <SelectContent>
            {models.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
