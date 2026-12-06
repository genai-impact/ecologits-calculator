import { afterEach, describe, expect, it, vi } from "vitest";

import {
  API_BASE_URL,
  ApiError,
  estimateImpacts,
  fetchCatalog,
  fetchModels,
} from "@/lib/api/client";

function mockJsonFetch(payload: unknown, status = 200) {
  const fetchMock = vi.fn(
    async () =>
      new Response(JSON.stringify(payload), {
        status,
        headers: { "Content-Type": "application/json" },
      }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchModels", () => {
  it("requests the provider's model list", async () => {
    const fetchMock = mockJsonFetch({ models: [] });
    await fetchModels("google_genai");

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE_URL}/v1beta/models/google_genai`,
      expect.objectContaining({ headers: expect.objectContaining({ Accept: "application/json" }) }),
    );
  });
});

describe("estimateImpacts", () => {
  it("posts the estimation payload", async () => {
    const fetchMock = mockJsonFetch({ impacts: {} });
    const payload = {
      provider: "openai",
      model_name: "gpt-5.5",
      output_token_count: 1000,
    };

    await estimateImpacts(payload);

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`${API_BASE_URL}/v1beta/estimations`);
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual(payload);
    expect((init.headers as Record<string, string>)["Content-Type"]).toBe(
      "application/json",
    );
  });
});

describe("error normalization", () => {
  it("uses the FastAPI detail string", async () => {
    mockJsonFetch({ detail: "Could not find model" }, 422);
    await expect(fetchModels("openai")).rejects.toThrow(
      new ApiError("Could not find model", 422),
    );
  });

  it("joins validation error messages", async () => {
    mockJsonFetch(
      { detail: [{ msg: "field required" }, { msg: "invalid value" }] },
      422,
    );
    await expect(fetchModels("openai")).rejects.toThrow(
      "field required; invalid value",
    );
  });

  it("falls back to the HTTP status", async () => {
    mockJsonFetch({}, 503);
    await expect(fetchModels("openai")).rejects.toThrow(
      "EcoLogits API error (HTTP 503)",
    );
  });
});

describe("fetchCatalog", () => {
  it("flattens every provider's models", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      const body = url.endsWith("/providers")
        ? { providers: ["openai", "anthropic"] }
        : url.endsWith("/models/openai")
          ? { models: [{ provider: "openai", name: "gpt-5.5" }] }
          : { models: [{ provider: "anthropic", name: "claude-fable-5" }] };
      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    const models = await fetchCatalog();

    expect(models.map((model) => model.name)).toEqual([
      "gpt-5.5",
      "claude-fable-5",
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
