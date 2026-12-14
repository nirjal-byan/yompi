"use client";

import { useMemo, useState } from "react";
import type { CityTransferInfo, ItineraryDayInfo } from "@yompi/shared";
import { Dropdown } from "@/components/ui/dropdown";
import { Switch } from "@/components/ui/switch";
import { buildJourney, gatewayCity } from "../lib/journey";
import { START_CITIES, type StartCity } from "../lib/start-cities";
import { ElevationStrip } from "./elevation-strip";
import { ItineraryTimelineItem } from "./itinerary-timeline-item";

const CITY_OPTIONS = START_CITIES.map(({ value, label }) => ({ value, label }));

const FALLBACK_CITY: StartCity = "KATHMANDU";

function scrollToStep(key: string) {
  document
    .getElementById(`itinerary-${key}`)
    ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

export function ItinerarySection({
  days,
  transfer,
}: {
  days: ItineraryDayInfo[];
  transfer: CityTransferInfo;
}) {
  const [start, setStart] = useState<StartCity>(gatewayCity(days) ?? FALLBACK_CITY);
  const [openKeys, setOpenKeys] = useState<Set<string>>(new Set());
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const journey = useMemo(() => buildJourney(days, start, transfer), [days, start, transfer]);
  const transferDays = journey.filter((step) => step.kind === "TRANSFER").length;
  const allOpen = journey.length > 0 && journey.every((step) => openKeys.has(step.key));

  function toggle(key: string) {
    setActiveKey(key);
    setOpenKeys((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);

      return next;
    });
  }

  function jumpTo(key: string) {
    setActiveKey(key);
    setOpenKeys((current) => new Set(current).add(key));
    requestAnimationFrame(() => scrollToStep(key));
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1 text-sm font-semibold sm:w-64">
          Where are you starting from?
          <Dropdown
            variant="field"
            label="Starting city"
            value={start}
            options={CITY_OPTIONS}
            onChange={setStart}
          />
        </div>
        <div className="flex flex-col items-end gap-1">
          <p className="text-sm text-muted" aria-live="polite">
            {journey.length} days in total
            {transferDays > 0 ? `, including ${transferDays} for getting there and back` : ""}
          </p>
          <Switch
            label="Expand all days"
            checked={allOpen}
            onChange={(open) =>
              setOpenKeys(open ? new Set(journey.map((step) => step.key)) : new Set())
            }
          />
        </div>
      </div>

      <ElevationStrip steps={journey} activeKey={activeKey} onSelect={jumpTo} />

      <ol className="flex flex-col gap-3">
        {journey.map((step, index) => (
          <ItineraryTimelineItem
            key={step.key}
            step={step}
            open={openKeys.has(step.key)}
            active={step.key === activeKey}
            isLast={index === journey.length - 1}
            onToggle={() => toggle(step.key)}
          />
        ))}
      </ol>

      {transferDays > 0 && transfer.options.length > 0 && (
        <p className="text-xs text-muted">
          Between Kathmandu and Pokhara you can take the{" "}
          {transfer.options
            .map((option) => `${option.mode.toLowerCase()} (${option.duration})`)
            .join(" or the ")}
          .
        </p>
      )}
    </div>
  );
}
