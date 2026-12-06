/**
 * EcoLogits API client.
 *
 * The OpenAPI document does not declare response models yet (responses are
 * `additionalProperties: true`), so response shapes are typed by hand from the
 * live API. `schema.d.ts` still owns the request contract.
 */

import type { CatalogModel, NumberOrRange } from "@/lib/models/catalog";

import type { components } from "./schema";

export type EstimationRequest =
  components["schemas"]["Body_post_estimations_v1beta_estimations_post"];

export type ApiWarning = { code: string; message: string };

export type ApiModel = {
  provider: string;
  name: string;
  architecture: {
    type: string;
    parameters: NumberOrRange | { total: NumberOrRange; active: NumberOrRange };
  };
  warnings?: ApiWarning[];
  sources?: string[];
  deployment?: {
    tps?: NumberOrRange | null;
    ttft?: NumberOrRange | null;
  };
};

export type ProviderListResponse = { providers: string[] };
export type ModelsResponse = { models: ApiModel[] };

export type ElectricityMix = {
  zone: string;
  gwp: number;
  adpe: number;
  pe: number;
  wue: number;
  warnings?: string[];
};
export type ElectricityMixResponse = { electricity_mix: ElectricityMix };

export type ImpactInterval = {
  type: string;
  name: string;
  /** Scalar for known architectures, min/max range when inferred. */
  value: number | { min: number; max: number };
  unit: string;
};

export type PhaseImpacts = {
  energy: ImpactInterval;
  gwp: ImpactInterval;
  adpe: ImpactInterval;
  pe: ImpactInterval;
  wcf: ImpactInterval;
};

export type EstimationImpacts = PhaseImpacts & {
  usage: PhaseImpacts | null;
  embodied: Omit<PhaseImpacts, "energy" | "wcf"> | null;
  warnings: ApiWarning[] | null;
  errors: ApiWarning[] | null;
};

export type EstimationResponse = { impacts: EstimationImpacts };

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_ECOLOGITS_API_URL ?? "https://api.ecologits.ai";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function errorMessage(body: unknown, status: number): string {
  if (typeof body === "object" && body !== null && "detail" in body) {
    const detail = (body as { detail: unknown }).detail;
    if (typeof detail === "string") {
      return detail;
    }
    if (Array.isArray(detail)) {
      const messages = detail
        .map((item) => (typeof item === "object" && item && "msg" in item ? String(item.msg) : null))
        .filter(Boolean);
      if (messages.length > 0) {
        return messages.join("; ");
      }
    }
  }
  return `EcoLogits API error (HTTP ${status})`;
}

async function requestJson<T>(
  path: string,
  init: RequestInit = {},
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    signal,
    headers: {
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(errorMessage(body, response.status), response.status);
  }

  return (await response.json()) as T;
}

export function fetchProviders(signal?: AbortSignal): Promise<ProviderListResponse> {
  return requestJson<ProviderListResponse>("/v1beta/providers", {}, signal);
}

export function fetchModels(
  provider: string,
  signal?: AbortSignal,
): Promise<ModelsResponse> {
  return requestJson<ModelsResponse>(
    `/v1beta/models/${encodeURIComponent(provider)}`,
    {},
    signal,
  );
}

export function fetchElectricityMix(
  zone: string,
  signal?: AbortSignal,
): Promise<ElectricityMixResponse> {
  return requestJson<ElectricityMixResponse>(
    `/v1beta/electricity-mix-zones/${encodeURIComponent(zone)}`,
    {},
    signal,
  );
}

export function estimateImpacts(
  payload: EstimationRequest,
  signal?: AbortSignal,
): Promise<EstimationResponse> {
  return requestJson<EstimationResponse>(
    "/v1beta/estimations",
    { method: "POST", body: JSON.stringify(payload) },
    signal,
  );
}

/**
 * Fetch every provider's model list and flatten it into catalog input rows.
 * Providers are queried in parallel; a failing provider fails the whole call.
 */
export async function fetchCatalog(signal?: AbortSignal): Promise<CatalogModel[]> {
  const { providers } = await fetchProviders(signal);
  const responses = await Promise.all(
    providers.map((provider) => fetchModels(provider, signal)),
  );
  return responses.flatMap((response) => response.models);
}
