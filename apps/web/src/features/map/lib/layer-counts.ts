import type { GeoFeature, TrekSummary } from "@yompi/shared";
import type { FeatureLayerKey } from "./engine/layers";

export type LayerCounts = Partial<Record<FeatureLayerKey, number>>;

export function layerCounts(features: GeoFeature[], treks: TrekSummary[]): LayerCounts {
  const count = (...kinds: string[]) =>
    features.filter((feature) => kinds.includes(feature.properties.kind)).length;

  return {
    treks: treks.filter((trek) => trek.trailId ?? trek.mapFeatureId).length,
    peaks: count("PEAK"),
    lakes: count("LAKE"),
    passes: count("PASS"),
    trails: count("TRAIL"),
    places: count("CITY", "GATEWAY"),
    rivers: count("RIVER"),
  };
}
