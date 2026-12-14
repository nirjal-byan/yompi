import type { CityTransferInfo, PeakFactInfo, TrekImageCreditInfo } from "@yompi/shared";
import { API_URL } from "@/lib/config";

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, { cache: "no-store", signal });
  if (!response.ok) throw new Error(`Request to ${path} failed with ${response.status}`);

  return (await response.json()) as T;
}

export function getPeakFacts(signal?: AbortSignal): Promise<PeakFactInfo[]> {
  return getJson("/peak-facts", signal);
}

export function getTrekImageCredits(): Promise<TrekImageCreditInfo[]> {
  return getJson("/trek-image-credits");
}

export function getCityTransfer(): Promise<CityTransferInfo> {
  return getJson("/city-transfers");
}
