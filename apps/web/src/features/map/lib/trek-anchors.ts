import type { TrekSummary } from "@yompi/shared";
import type { TrekTag } from "./engine/types";

function anchorId(trek: TrekSummary): string | null {
  return trek.trailId ?? trek.mapFeatureId;
}

export function trekAnchors(treks: TrekSummary[]): Record<string, TrekTag> {
  const anchors: Record<string, TrekTag> = {};

  for (const trek of treks) {
    const id = anchorId(trek);
    if (id) anchors[id] = { slug: trek.slug, name: trek.name };
  }

  return anchors;
}

export function trekForFeature(treks: TrekSummary[], featureId: string): TrekSummary | undefined {
  return treks.find((trek) => anchorId(trek) === featureId);
}
