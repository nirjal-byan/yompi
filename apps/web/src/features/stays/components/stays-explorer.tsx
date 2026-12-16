"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import type { StayInfo, StayTier } from "@yompi/shared";
import { MascotSays } from "@/components/shared/mascot";
import { Button } from "@/components/ui/button";
import { Dropdown } from "@/components/ui/dropdown";
import { TIER_LABEL } from "@/features/treks/lib/tiers";
import type { TrekImage } from "@/features/treks/lib/trek-image";
import { destinations } from "../lib/destinations";
import { DestinationCard } from "./destination-card";
import { StayCard } from "./stay-card";

const ALL = "ALL";

const TIER_OPTIONS: Array<{ value: StayTier | typeof ALL; label: string }> = [
  { value: ALL, label: "Any level" },
  ...(Object.entries(TIER_LABEL) as Array<[StayTier, string]>).map(([value, label]) => ({
    value,
    label,
  })),
];

interface StaysExplorerProps {
  stays: StayInfo[];
  images: Record<string, TrekImage | null>;
}

export function StaysExplorer({ stays, images }: StaysExplorerProps) {
  const router = useRouter();
  const trekSlug = useSearchParams().get("trek");
  const [tier, setTier] = useState<StayTier | typeof ALL>(ALL);
  const places = useMemo(() => destinations(stays), [stays]);
  const selected = places.find((place) => place.slug === trekSlug);

  if (!selected) {
    return (
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {places.map((place) => (
          <li key={place.slug}>
            <DestinationCard destination={place} image={images[place.slug] ?? null} />
          </li>
        ))}
      </ul>
    );
  }

  const visible = stays.filter(
    (stay) => stay.trekSlug === selected.slug && (tier === ALL || stay.tier === tier),
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Link href="/stays" className="text-sm font-semibold underline underline-offset-4">
          ← All destinations
        </Link>
        <h2 className="text-2xl font-bold tracking-tight">Stays on the {selected.name}</h2>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[260px_1fr]">
        <aside
          aria-label="Stay filters"
          className="flex flex-col gap-4 rounded-2xl border border-border-soft bg-surface p-5 lg:sticky lg:top-6"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Filters</h3>
            <p className="text-xs text-muted" aria-live="polite">
              {visible.length} {visible.length === 1 ? "stay" : "stays"}
            </p>
          </div>
          <div className="flex flex-col gap-1 text-sm font-semibold">
            Destination
            <Dropdown
              variant="field"
              label="Destination"
              value={selected.slug}
              options={places.map(({ slug, name }) => ({ value: slug, label: name }))}
              onChange={(slug) => router.push(`/stays?trek=${slug}`)}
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
          <Button type="button" variant="soft" onClick={() => setTier(ALL)}>
            Reset filters
          </Button>
        </aside>

        {visible.length === 0 ? (
          <MascotSays pose="think" title="No stays match that comfort level.">
            Try another level and I&apos;ll sniff out more.
          </MascotSays>
        ) : (
          <ul className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((stay) => (
              <li key={stay.slug}>
                <StayCard stay={stay} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
