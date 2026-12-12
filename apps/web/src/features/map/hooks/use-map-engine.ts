"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { GeoFeature, GeoFeatureCollection, TrekSummary } from "@yompi/shared";
import { ALL_LAYERS_ON, showAllFeatures, toggleLayer as nextLayers } from "../lib/engine/layers";
import type { MapLayers, NepalMapEngine } from "../lib/map-engine";
import { trekAnchors } from "../lib/trek-anchors";
import { getGeoFeatures } from "../services/geo-api";

export function useMapEngine(initialFeatureId: string | null = null, treks: TrekSummary[] = []) {
  const hostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<NepalMapEngine | null>(null);
  const layersRef = useRef<MapLayers>(ALL_LAYERS_ON);
  const isolatedRef = useRef<GeoFeature | null>(null);
  const initialFeatureIdRef = useRef(initialFeatureId);
  const anchors = useMemo(() => trekAnchors(treks), [treks]);
  const anchorsRef = useRef(anchors);

  const [data, setData] = useState<GeoFeatureCollection | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [layers, setLayers] = useState<MapLayers>(ALL_LAYERS_ON);
  const [selected, setSelected] = useState<GeoFeature | null>(null);
  const [isolated, setIsolated] = useState<GeoFeature | null>(null);

  useEffect(() => {
    let cancelled = false;

    getGeoFeatures()
      .then((result) => !cancelled && setData(result))
      .catch(() => !cancelled && setFailed(true));

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  useEffect(() => {
    const host = hostRef.current;
    if (!data || !host) return;

    let cancelled = false;
    let engine: NepalMapEngine | null = null;

    void import("../lib/map-engine").then(async ({ NepalMapEngine }) => {
      const created = new NepalMapEngine();
      await created.init(host, data, { onSelect: setSelected });

      if (cancelled) {
        created.destroy();
        return;
      }

      created.setLayers(layersRef.current);
      created.setTrekAnchors(anchorsRef.current);

      const initialId = initialFeatureIdRef.current;
      if (initialId && data.features.some((feature) => feature.id === initialId)) {
        created.select(initialId, true);
      }

      engine = created;
      engineRef.current = created;
    });

    return () => {
      cancelled = true;
      engine?.destroy();
      engineRef.current = null;
    };
  }, [data]);

  useEffect(() => {
    anchorsRef.current = anchors;
    engineRef.current?.setTrekAnchors(anchors);
  }, [anchors]);

  const searchableFeatures = useMemo(
    () =>
      (data?.features ?? []).filter(
        (feature) =>
          feature.properties.kind !== "COUNTRY_BOUNDARY" && feature.properties.kind !== "RIVER",
      ),
    [data],
  );

  function clearIsolation() {
    if (!isolatedRef.current) return;
    isolatedRef.current = null;
    setIsolated(null);
    engineRef.current?.isolate(null);
  }

  function isolateFeature(feature: GeoFeature) {
    isolatedRef.current = feature;
    setIsolated(feature);
    engineRef.current?.isolate(feature.id);
  }

  function applyLayers(next: MapLayers) {
    clearIsolation();
    layersRef.current = next;
    setLayers(next);
    engineRef.current?.setLayers(next);
  }

  const toggleLayer = (key: keyof MapLayers) => applyLayers(nextLayers(layersRef.current, key));
  const showAllLayers = () => applyLayers(showAllFeatures(layersRef.current));

  function retry() {
    setFailed(false);
    setAttempt((count) => count + 1);
  }

  return {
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
    clearSelection: () => engineRef.current?.select(null, false),
    zoomBy: (factor: number) => engineRef.current?.zoomBy(factor),
    focusTrails: (matches: (name: string) => boolean) => engineRef.current?.focusTrails(matches),
  };
}
