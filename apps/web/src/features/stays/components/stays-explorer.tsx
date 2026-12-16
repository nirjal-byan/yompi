"use client";

import { MascotSays } from "@/components/shared/mascot";
import { useMemo, useState } from "react";
import type { StayInfo, StayTier } from "@yompi/shared";
import { Button } from "@/components/ui/button";
import { Dropdown } from "@/components/ui/dropdown";
import { TIER_LABEL } from "@/features/treks/lib/tiers";
import type { TrekImage } from "@/features/treks/lib/trek-image";
import { StayCard } from "./stay-card";

const ALL = "ALL";

const TIER_OPTIONS: Array<{ value: StayTier | typeof ALL; label: string }> = [
  { value: ALL, label: "Any level" },
  ...(Object.entries(TIER_LABEL) as Array<[StayTier, string]>).map(([value, label]) => ({
    value,
    label,
  })),
];

function uniqueTreks(stays: StayInfo[]): Array<{ slug: string; name: string }> {
  const treks = new Map(stays.map((stay) => [stay.trekSlug, stay.trekName]));

  return [...treks].map(([slug, name]) => ({ slug, name }));
}

interface StaysExplorerProps {
  stays: StayInfo[];
  images: Record<string, TrekImage | null>;
}

export function StaysExplorer({ stays, images }: StaysExplorerProps) {
  const [trek, setTrek] = useState(ALL);
  const [tier, setTier] = useState<StayTier | typeof ALL>(ALL);

  const trekOptions = useMemo(
    () => [
      { value: ALL, label: "All treks" },
      ...uniqueTreks(stays).map(({ slug, name }) => ({ value: slug, label: name })),
    ],
    [stays],
  );
  const visible = stays.filter(
    (stay) => (trek === ALL || stay.trekSlug === trek) && (tier === ALL || stay.tier === tier),
  );

  function reset() {
    setTrek(ALL);
    setTier(ALL);
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[260px_1fr]">
      <aside
        aria-label="Stay filters"
        className="flex flex-col gap-4 rounded-2xl border border-border-soft bg-surface p-5 lg:sticky lg:top-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Filters</h2>
          <p className="text-xs text-muted" aria-live="polite">
            {visible.length} {visible.length === 1 ? "stay" : "stays"}
          </p>
        </div>
        <div className="flex flex-col gap-1 text-sm font-semibold">
          Trek
          <Dropdown
            variant="field"
            label="Trek"
            value={trek}
            options={trekOptions}
            onChange={setTrek}
          />
        </div>
        <div className="flex flex-col gap-1 text-sm font-semibold">
          Comfort level
          <Dropdown
            variant="field"
            label="Comfort level"
            value={tier}
            options={TIER_OPTIONS}
            onChange={setTier}
          />
        </div>
        <Button type="button" variant="soft" onClick={reset}>
          Reset filters
        </Button>
      </aside>

      {visible.length === 0 ? (
        <MascotSays pose="think" title="No stays match those filters.">
          Try a different trek or comfort level and I&apos;ll sniff out more.
        </MascotSays>
      ) : (
        <ul className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((stay) => (
            <li key={stay.slug}>
              <StayCard stay={stay} image={images[stay.trekSlug] ?? null} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
