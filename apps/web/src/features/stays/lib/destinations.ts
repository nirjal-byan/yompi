import type { StayInfo } from "@yompi/shared";

export interface Destination {
  slug: string;
  name: string;
  region: string;
  stayCount: number;
}

export function destinations(stays: StayInfo[]): Destination[] {
  const bySlug = new Map<string, Destination>();

  for (const { trekSlug, trekName, region } of stays) {
    const current = bySlug.get(trekSlug);
    bySlug.set(trekSlug, {
      slug: trekSlug,
      name: trekName,
      region,
      stayCount: (current?.stayCount ?? 0) + 1,
    });
  }

  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name));
}
