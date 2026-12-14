"use client";

import { MascotSays } from "@/components/shared/mascot";
import { useMemo, useState } from "react";
import type { StayInfo, StayTier } from "@yompi/shared";
import { Dropdown } from "@/components/ui/dropdown";
import { TIER_LABEL } from "@/features/treks/lib/tiers";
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

export function StaysExplorer({ stays }: { stays: StayInfo[] }) {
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

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:max-w-xl">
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
      </div>

      <p className="text-sm text-muted" aria-live="polite">
        {visible.length} {visible.length === 1 ? "stay" : "stays"}
      </p>

      {visible.length === 0 ? (
        <MascotSays pose="think" title="No stays match those filters.">
          Try a different trek or comfort level and I&apos;ll sniff out more.
        </MascotSays>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((stay) => (
            <li key={stay.slug}>
              <StayCard stay={stay} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
