const RATES_URL = "https://open.er-api.com/v6/latest/USD";

interface RatesResponse {
  result: string;
  rates?: Record<string, number>;
}

export async function getNprPerUsd(signal?: AbortSignal): Promise<number> {
  const response = await fetch(RATES_URL, { signal });
  if (!response.ok) throw new Error(`Rates request failed with ${response.status}`);

  const body = (await response.json()) as RatesResponse;
  const rate = body.rates?.NPR;
  if (body.result !== "success" || typeof rate !== "number") {
    throw new Error("Rates response had no NPR rate");
  }

  return rate;
}
