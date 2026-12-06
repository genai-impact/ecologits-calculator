/** TanStack Query hooks around the EcoLogits API. */

import { keepPreviousData, useQueries, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import {
  type EstimationRequest,
  estimateImpacts,
  fetchCatalog,
  fetchElectricityMix,
  fetchModels,
} from "@/lib/api/client";
import { buildCatalog, type ModelRow } from "@/lib/models/catalog";

/** Model catalog and electricity mix change rarely. */
export const CATALOG_STALE_TIME = 24 * 60 * 60 * 1000;

export const API_KEYS = {
  catalog: ["catalog"] as const,
  models: (provider: string) => ["models", provider] as const,
  mix: (zone: string) => ["mix", zone] as const,
};

export function useCatalog() {
  const query = useQuery({
    queryKey: API_KEYS.catalog,
    queryFn: ({ signal }) => fetchCatalog(signal),
    staleTime: CATALOG_STALE_TIME,
  });

  const rows = useMemo(
    () => (query.data ? buildCatalog(query.data) : []),
    [query.data],
  );

  return { rows, isLoading: query.isLoading, error: query.error };
}

export function useModels(provider: string | null) {
  const query = useQuery({
    queryKey: API_KEYS.models(provider ?? ""),
    queryFn: ({ signal }) => fetchModels(provider as string, signal),
    staleTime: CATALOG_STALE_TIME,
    enabled: Boolean(provider),
  });

  const rows: ModelRow[] = useMemo(
    () => (query.data ? buildCatalog(query.data.models, { filterMain: false }) : []),
    [query.data],
  );

  return { rows, isLoading: query.isLoading, error: query.error };
}

export function useElectricityMix(zone: string | null) {
  return useQuery({
    queryKey: API_KEYS.mix(zone ?? ""),
    queryFn: ({ signal }) => fetchElectricityMix(zone as string, signal),
    staleTime: CATALOG_STALE_TIME,
    enabled: Boolean(zone),
  });
}

/** Estimations are POSTed with the current inputs, so the payload is the key. */
export function useEstimation(payload: EstimationRequest | null) {
  return useQuery(estimationOptions(payload));
}

function estimationOptions(payload: EstimationRequest | null) {
  return {
    queryKey: ["estimation", payload] as const,
    queryFn: ({ signal }: { signal: AbortSignal }) => {
      if (!payload) {
        throw new Error("No estimation payload");
      }
      return estimateImpacts(payload, signal);
    },
    enabled: Boolean(payload),
    staleTime: 0,
    placeholderData: keepPreviousData,
    retry: 1,
  };
}

/** Parallel estimations, one per payload (model mapping). */
export function useEstimations(payloads: EstimationRequest[]) {
  return useQueries({
    queries: payloads.map((payload) => estimationOptions(payload)),
  });
}
