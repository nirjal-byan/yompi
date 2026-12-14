export const SAMPLE_SOURCE_URL = "https://example.org/yompi-sample-data";

export const isSampleSource = (url: string) => url === SAMPLE_SOURCE_URL;

export const STALE_AFTER_MONTHS = 18;

export function isStale(verifiedAt: string | Date, now = new Date()): boolean {
  const cutoff = new Date(now);
  cutoff.setMonth(cutoff.getMonth() - STALE_AFTER_MONTHS);
  return new Date(verifiedAt) < cutoff;
}

export interface SourceCitation {
  name: string;
  url: string;

  verifiedAt: string;

  stale: boolean;
}

export interface SourcedRecord {
  sourceName: string;
  sourceUrl: string;
  verifiedAt: string;
}
