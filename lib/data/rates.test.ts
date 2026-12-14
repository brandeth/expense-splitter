import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Outside Next.js, "use cache" is a plain string, so every call fetches.
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock("./time", () => ({ getNow: async () => Date.now() }));

const RESPONSE = ["AUD", "CAD", "CHF", "CNY", "EUR", "GBP", "INR", "JPY", "MXN", "PHP"].map((quote, i) => ({
  date: "2026-12-08",
  base: "USD",
  quote,
  rate: i + 1.5,
}));

const ok = () => new Response(JSON.stringify(RESPONSE), { status: 200 });

async function load() {
  vi.resetModules(); // a fresh module: no last good table
  return import("./rates");
}

describe("getExchangeRates", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("asks Frankfurter for every supported currency against USD", async () => {
    fetchMock.mockResolvedValue(ok());
    const { getExchangeRates } = await load();
    const rates = await getExchangeRates();
    expect(rates.status).toBe("live");
    expect(String(fetchMock.mock.calls[0][0])).toBe(
      "https://api.frankfurter.dev/v2/rates?base=USD&quotes=EUR,GBP,JPY,CAD,AUD,CHF,CNY,INR,MXN,PHP",
    );
  });

  it("uses CURRENCY_API_BASE_URL when set", async () => {
    vi.stubEnv("CURRENCY_API_BASE_URL", "http://127.0.0.1:9/v2/");
    fetchMock.mockResolvedValue(ok());
    const { getExchangeRates } = await load();
    await getExchangeRates();
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/^http:\/\/127\.0\.0\.1:9\/v2\/rates\?/);
  });

  it("is unavailable when the first fetch and its retry fail, and never throws", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    const { getExchangeRates } = await load();
    await expect(getExchangeRates()).resolves.toEqual({ status: "unavailable" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("retries once after a timeout, which a slow first response can hit", async () => {
    fetchMock
      .mockRejectedValueOnce(new DOMException("The operation was aborted due to timeout", "TimeoutError"))
      .mockResolvedValueOnce(ok());
    const { getExchangeRates } = await load();
    await expect(getExchangeRates()).resolves.toMatchObject({ status: "live" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("retries once when the provider is busy or failing", async () => {
    fetchMock.mockResolvedValueOnce(new Response("down", { status: 503 })).mockResolvedValueOnce(ok());
    const { getExchangeRates } = await load();
    await expect(getExchangeRates()).resolves.toMatchObject({ status: "live" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("doesn't retry a request the provider rejects", async () => {
    fetchMock.mockResolvedValue(new Response("not found", { status: 404 }));
    const { getExchangeRates } = await load();
    await expect(getExchangeRates()).resolves.toEqual({ status: "unavailable" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("gives each attempt a timeout", async () => {
    fetchMock.mockResolvedValue(ok());
    const { getExchangeRates } = await load();
    await getExchangeRates();
    expect(fetchMock.mock.calls[0][1]?.signal).toBeInstanceOf(AbortSignal);
  });

  it("falls back to the last good table as outdated", async () => {
    fetchMock.mockResolvedValueOnce(ok()).mockResolvedValue(new Response("down", { status: 503 }));
    const { getExchangeRates } = await load();
    const live = await getExchangeRates();
    const fallback = await getExchangeRates();
    expect(live.status).toBe("live");
    expect(fallback.status).toBe("outdated");
    expect(fallback.status !== "unavailable" && fallback.table.perUsd.JPY).toBe(
      live.status !== "unavailable" && live.table.perUsd.JPY,
    );
  });

  it("treats a malformed response like an outage", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "not found" }), { status: 200 }));
    const { getExchangeRates } = await load();
    await expect(getExchangeRates()).resolves.toEqual({ status: "unavailable" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
