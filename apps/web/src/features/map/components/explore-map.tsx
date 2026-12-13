"use client";

import { useMemo, useState } from "react";
import type { TrekSummary } from "@yompi/shared";
import { useMapEngine } from "../hooks/use-map-engine";
import { BUTTON_ZOOM_FACTOR } from "../lib/engine/constants";
import { layerCounts } from "../lib/layer-counts";
import { trekForFeature } from "../lib/trek-anchors";
import { Compass } from "./compass";
import { FeatureCard } from "./feature-card";
import { IntroCard } from "./intro-card";
import { LayerChips } from "./layer-chips";
import { MapAttribution } from "./map-attribution";
import { MapPlaceholder } from "./map-placeholder";
import { MapSearch } from "./map-search";
import { TrailCard } from "./trail-card";
import { ZoomControls } from "./zoom-controls";

const isAnnapurnaTrail = (name: string) => /annapurna/i.test(name);

interface ExploreMapProps {
  initialFeatureId?: string | null;
  treks?: TrekSummary[];
}

export function ExploreMap({ initialFeatureId = null, treks = [] }: ExploreMapProps) {
  const {
    hostRef,
    data,
    failed,
    retry,
    layers,
    toggleLayer,
    showAllLayers,
    selected,
    searchableFeatures,
    isolated,
    isolateFeature,
    clearIsolation,
    clearSelection,
    zoomBy,
    focusTrails,
  } = useMapEngine(initialFeatureId, treks);
  const [introClosed, setIntroClosed] = useState(false);
  const selectedTrek = selected ? trekForFeature(treks, selected.id) : undefined;
  const hasMappedTreks = treks.some((trek) => trek.trailId ?? trek.mapFeatureId);
  const counts = useMemo(() => (data ? layerCounts(data.features, treks) : {}), [data, treks]);

  return (
    <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-4 px-6 py-4 sm:gap-5 sm:py-6">
      <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-6">
        <div className="flex flex-col gap-2">
          <p className="hidden text-xs font-medium text-accent sm:block">
            The Himalayas are calling
          </p>
          <h1 className="font-display text-3xl font-semibold sm:text-5xl">
            Big mountains. Little hops.
          </h1>
          <p className="hidden text-muted sm:block">
            Explore Nepal like a game. Plan your trek for the real world.
          </p>
        </div>
        <MapSearch
          features={searchableFeatures}
          active={isolated}
          onPick={isolateFeature}
          onClear={clearIsolation}
        />
      </div>

      <LayerChips
        layers={layers}
        onToggle={toggleLayer}
        onShowAll={showAllLayers}
        showTreks={hasMappedTreks}
        counts={counts}
      />

      <section className="relative h-[calc(100dvh-380px)] min-h-[460px] overflow-hidden rounded-2xl border border-border-soft bg-[#f1ebdc] shadow-sm">
        <div ref={hostRef} className="absolute inset-0" />

        {!data && <MapPlaceholder failed={failed} onRetry={retry} />}

        {data && (
          <>
            <p className="pointer-events-none absolute top-3 left-3 rounded-full bg-surface px-3 py-1.5 text-xs font-semibold shadow-sm">
              Nepal / Adventure map
            </p>

            <Compass />

            <ZoomControls
              onZoomIn={() => zoomBy(BUTTON_ZOOM_FACTOR)}
              onZoomOut={() => zoomBy(1 / BUTTON_ZOOM_FACTOR)}
            />

            <div className="absolute bottom-3 left-3 flex max-h-[calc(100%-1.5rem)] max-w-[calc(100%-1.5rem)]">
              {selected?.properties.kind === "TRAIL" && (
                <TrailCard feature={selected} trek={selectedTrek} onClose={clearSelection} />
              )}
              {selected && selected.properties.kind !== "TRAIL" && (
                <FeatureCard feature={selected} trek={selectedTrek} onClose={clearSelection} />
              )}
              {!selected && !introClosed && (
                <IntroCard
                  onStart={() => focusTrails(isAnnapurnaTrail)}
                  onClose={() => setIntroClosed(true)}
                />
              )}
            </div>

            <MapAttribution sources={data.sources} />
          </>
        )}
      </section>

      <p className="text-xs text-muted">
        Real peaks, cities and trails from open map data. Some trails are only partly mapped, and
        nothing here is live trail advice.
      </p>
    </main>
  );
}
