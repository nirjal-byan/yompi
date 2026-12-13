"use client";

import { MascotSays } from "@/components/shared/mascot";
import Image from "next/image";
import type { TrekSummary } from "@yompi/shared";
import type { TrekImage } from "../lib/trek-image";
import { useCompareSelection } from "../hooks/use-compare-selection";
import { useTrekFilters } from "../hooks/use-trek-filters";
import { CompareTray } from "./compare-tray";
import { TrekCard } from "./trek-card";
import { TrekFilters } from "./trek-filters";

interface TreksExplorerProps {
  treks: TrekSummary[];
  images: Record<string, TrekImage | null>;
}

function PreparationNote() {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-accent-soft px-6 py-4">
      <Image src="/brand/yompi-mark.png" alt="" width={44} height={40} />
      <div>
        <p className="text-sm font-semibold">A little preparation goes a long way.</p>
        <p className="text-xs text-muted">
          Check permits, acclimatisation and recent trail reports before setting off. Prices are
          estimates built from sourced permit and daily costs.
        </p>
      </div>
    </div>
  );
}

export function TreksExplorer({ treks, images }: TreksExplorerProps) {
  const { bounds, filters, filtered, ...actions } = useTrekFilters(treks);
  const compare = useCompareSelection();
  const comparedTreks = compare.slugs.flatMap((slug) => treks.filter((trek) => trek.slug === slug));

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <TrekFilters
        bounds={bounds}
        filters={filters}
        resultCount={filtered.length}
        onToggleRegion={actions.toggleRegion}
        onMaxCost={actions.setMaxCost}
        onMaxAltitude={actions.setMaxAltitude}
        onReset={actions.reset}
      />

      <div className="flex min-w-0 flex-col gap-6">
        <CompareTray treks={comparedTreks} onRemove={compare.toggle} onClear={compare.clear} />

        {filtered.length === 0 && (
          <MascotSays pose="think" title="No treks match those filters.">
            Try widening them, or reset to see every trek.
          </MascotSays>
        )}

        {filtered.length > 0 && (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((trek) => (
              <li key={trek.slug}>
                <TrekCard
                  trek={trek}
                  image={images[trek.slug] ?? null}
                  comparing={compare.has(trek.slug)}
                  compareFull={compare.isFull}
                  onToggleCompare={() => compare.toggle(trek.slug)}
                />
              </li>
            ))}
          </ul>
        )}

        <PreparationNote />
      </div>
    </div>
  );
}
