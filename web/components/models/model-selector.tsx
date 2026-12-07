"use client";

import { useMemo } from "react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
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

type ModelSelectProps = {
  id: string;
  rows: ModelRow[];
  provider: string;
  model: string;
  onChange: (selection: { provider: string; model: string }) => void;
  className?: string;
};

/** One select listing every model, grouped by provider. */
export function ModelSelect({
  id,
  rows,
  provider,
  model,
  onChange,
  className,
}: ModelSelectProps) {
  const providers = useMemo(() => providerOptions(rows), [rows]);
  const value = provider && model ? `${provider}::${model}` : undefined;

  return (
    <Select
      value={value}
      onValueChange={(next) => {
        const [nextProvider, nextModel] = next.split("::");
        onChange({ provider: nextProvider, model: nextModel });
      }}
    >
      <SelectTrigger id={id} className={className}>
        <SelectValue placeholder="Select a model">
          {value ? (
            <span className="truncate">
              <span className="text-muted-foreground">{provider} · </span>
              {model}
            </span>
          ) : undefined}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {providers.map((name) => (
          <SelectGroup key={name}>
            <SelectLabel>{name}</SelectLabel>
            {modelOptions(rows, name).map((modelName) => (
              <SelectItem key={modelName} value={`${name}::${modelName}`}>
                {modelName}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
}
