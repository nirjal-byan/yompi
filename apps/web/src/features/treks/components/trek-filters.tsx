"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { FILTER_STEPS, type TrekBounds, type TrekFilters } from "../lib/filter-treks";
import { useCurrency } from "@/components/shared/currency-provider";
import { formatMetres } from "../lib/format";

interface TrekFiltersProps {
  bounds: TrekBounds;
  filters: TrekFilters;
  resultCount: number;
  onToggleRegion: (region: string) => void;
  onMaxCost: (value: number) => void;
  onMaxAltitude: (value: number) => void;
  onReset: () => void;
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-3 border-t border-border-soft pt-4">
      <legend className="text-xs font-medium text-muted">{title}</legend>
      {children}
    </fieldset>
  );
}

interface RangeProps {
  label: string;
  value: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}

function RangeField({ label, value, max, step, display, onChange }: RangeProps) {
  return (
    <label className="flex flex-col gap-2 text-sm">
      <span className="flex justify-between gap-2">
        <span>{label}</span>
        <span className="font-semibold">{display}</span>
      </span>
      <input
        type="range"
        min={step}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="accent-foreground"
      />
    </label>
  );
}

export function TrekFilters(props: TrekFiltersProps) {
  const { bounds, filters, resultCount } = props;
  const { format } = useCurrency();
  const [expanded, setExpanded] = useState(false);

  return (
    <aside
      aria-label="Filter treks"
      className="flex flex-col gap-4 rounded-2xl border border-border-soft bg-surface p-5 lg:sticky lg:top-6 lg:self-start"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Filters</h2>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted" aria-live="polite">
            {resultCount} {resultCount === 1 ? "trek" : "treks"}
          </span>
          <button
            type="button"
            onClick={() => setExpanded((current) => !current)}
            aria-expanded={expanded}
            aria-controls="trek-filter-fields"
            className="rounded-full border border-border px-3 py-1.5 text-sm lg:hidden"
          >
            {expanded ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      <div
        id="trek-filter-fields"
        className={cn("flex-col gap-4 lg:flex", expanded ? "flex" : "hidden")}
      >
        <FilterGroup title="Region">
          <div className="flex flex-wrap gap-2">
            {bounds.regions.map((region) => {
              const active = filters.regions.includes(region);

              return (
                <button
                  key={region}
                  type="button"
                  aria-pressed={active}
                  onClick={() => props.onToggleRegion(region)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-surface hover:bg-surface-muted",
                  )}
                >
                  {region}
                </button>
              );
            })}
          </div>
        </FilterGroup>

        {bounds.maxCostNpr > 0 && (
          <FilterGroup title="Price per person">
            <RangeField
              label="Up to"
              value={filters.maxCostNpr}
              max={bounds.maxCostNpr}
              step={FILTER_STEPS.cost}
              display={format(filters.maxCostNpr)}
              onChange={props.onMaxCost}
            />
          </FilterGroup>
        )}

        {bounds.maxAltitudeM > 0 && (
          <FilterGroup title="Altitude">
            <RangeField
              label="Up to"
              value={filters.maxAltitudeM}
              max={bounds.maxAltitudeM}
              step={FILTER_STEPS.altitude}
              display={formatMetres(filters.maxAltitudeM)}
              onChange={props.onMaxAltitude}
            />
          </FilterGroup>
        )}

        <Button type="button" variant="soft" onClick={props.onReset}>
          Reset filters
        </Button>
      </div>
    </aside>
  );
}
