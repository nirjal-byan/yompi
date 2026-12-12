import { cn } from "@/lib/cn";
import { type FeatureLayerKey, areAllFeaturesShown } from "../lib/engine/layers";
import type { LayerCounts } from "../lib/layer-counts";
import type { MapLayers } from "../lib/map-engine";
import { LayerIcon } from "./layer-icons";

const FEATURE_CHIPS: Array<{ key: FeatureLayerKey; label: string }> = [
  { key: "treks", label: "Treks" },
  { key: "peaks", label: "Peaks" },
  { key: "lakes", label: "Lakes" },
  { key: "passes", label: "Passes" },
  { key: "trails", label: "Trails" },
  { key: "rivers", label: "Rivers" },
  { key: "places", label: "Cities & gateways" },
];

const CHIP_CLASS =
  "group inline-flex h-10 shrink-0 items-center gap-2 border-2 border-foreground px-3.5 text-sm font-medium whitespace-nowrap transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none";
const CHIP_IDLE_CLASS =
  "bg-surface hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_var(--foreground)] active:translate-y-0 active:shadow-none";
const CHIP_ACTIVE_CLASS =
  "-translate-y-0.5 bg-foreground text-background shadow-[3px_3px_0_0_var(--primary)] active:translate-y-0 active:shadow-none";

interface LayerChipsProps {
  layers: MapLayers;
  counts: LayerCounts;
  showTreks: boolean;
  onToggle: (key: keyof MapLayers) => void;
  onShowAll: () => void;
}

function Count({ value, active }: { value: number | undefined; active: boolean }) {
  if (value === undefined) return null;

  return (
    <span
      className={cn(
        "min-w-5 px-1 text-center font-mono text-[11px] leading-5",
        active ? "bg-background/20" : "bg-surface-muted",
      )}
    >
      {value}
    </span>
  );
}

export function LayerChips({ layers, counts, showTreks, onToggle, onShowAll }: LayerChipsProps) {
  const showingAll = areAllFeaturesShown(layers);
  const chips = FEATURE_CHIPS.filter(({ key }) => {
    if (key === "treks") return showTreks;
    if (key === "rivers") return (counts.rivers ?? 0) > 0;

    return true;
  });

  return (
    <div
      className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pt-1 pb-2 sm:flex-wrap sm:overflow-visible"
      role="group"
      aria-label="Map layers"
    >
      <button
        type="button"
        aria-pressed={showingAll}
        onClick={onShowAll}
        className={cn(CHIP_CLASS, showingAll ? CHIP_ACTIVE_CLASS : CHIP_IDLE_CLASS)}
      >
        <LayerIcon name="all" active={showingAll} />
        All
      </button>

      {chips.map(({ key, label }) => {
        const active = !showingAll && layers[key];

        return (
          <button
            key={key}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(key)}
            className={cn(CHIP_CLASS, active ? CHIP_ACTIVE_CLASS : CHIP_IDLE_CLASS)}
          >
            <LayerIcon name={key} active={active} />
            {label}
            <Count value={counts[key]} active={active} />
          </button>
        );
      })}
    </div>
  );
}
