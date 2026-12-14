"use client";

import { useMemo, useState } from "react";
import type { AccommodationTier, TrekInfo } from "@yompi/shared";
import { Field, Input } from "@/components/ui/input";
import { Dropdown } from "@/components/ui/dropdown";
import { Switch } from "@/components/ui/switch";
import { calculateBudget, type BudgetInput } from "../lib/budget";
import { Money } from "@/components/shared/money";
import { TIER_LABEL } from "../lib/tiers";

const TIER_OPTIONS = (Object.entries(TIER_LABEL) as Array<[AccommodationTier, string]>).map(
  ([value, label]) => ({ value, label }),
);

const MAX_GROUP_SIZE = 30;
const MAX_PORTERS = 20;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(Math.round(value) || min, min), max);
}

export function BudgetCalculator({ trek }: { trek: TrekInfo }) {
  const [input, setInput] = useState<BudgetInput>({
    groupSize: 2,
    days: trek.minDays,
    tier: "BUDGET",
    includeGuide: false,
    porters: 0,
  });

  const budget = useMemo(
    () => calculateBudget(input, trek.permits, trek.costs),
    [input, trek.permits, trek.costs],
  );
  const update = (changes: Partial<BudgetInput>) =>
    setInput((current) => ({ ...current, ...changes }));

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Group size" htmlFor="budget-group">
          <Input
            id="budget-group"
            type="number"
            min={1}
            max={MAX_GROUP_SIZE}
            value={input.groupSize}
            onChange={(event) =>
              update({ groupSize: clamp(+event.target.value, 1, MAX_GROUP_SIZE) })
            }
          />
        </Field>
        <Field label="Days" htmlFor="budget-days">
          <Input
            id="budget-days"
            type="number"
            min={trek.minDays}
            max={trek.maxDays}
            value={input.days}
            onChange={(event) =>
              update({ days: clamp(+event.target.value, trek.minDays, trek.maxDays) })
            }
          />
        </Field>
        <Field label="Lodging" htmlFor="budget-tier">
          <Dropdown
            id="budget-tier"
            variant="field"
            label="Lodging"
            value={input.tier}
            options={TIER_OPTIONS}
            onChange={(tier) => update({ tier })}
          />
        </Field>
        <Field label="Porters" htmlFor="budget-porters">
          <Input
            id="budget-porters"
            type="number"
            min={0}
            max={MAX_PORTERS}
            value={input.porters}
            onChange={(event) => update({ porters: clamp(+event.target.value, 0, MAX_PORTERS) })}
          />
        </Field>
        <Switch
          className="col-span-2"
          label="Hire a guide"
          checked={input.includeGuide}
          onChange={(includeGuide) => update({ includeGuide })}
        />
      </div>

      <div className="flex flex-col gap-3">
        <ul className="flex flex-col gap-1.5 text-sm">
          {budget.lines.map((line) => (
            <li key={line.label} className="flex justify-between gap-3">
              <span className="text-muted">{line.label}</span>
              <span className="font-medium">
                {line.amountNpr === null ? "no sourced rate" : <Money amountNpr={line.amountNpr} />}
              </span>
            </li>
          ))}
        </ul>
        <div className="border-t border-border-soft pt-3" aria-live="polite">
          <p className="text-xs font-medium text-muted">Estimated total</p>
          <p className="font-display text-3xl font-semibold">
            <Money amountNpr={budget.totalNpr} />
          </p>
          <p className="text-sm text-muted">
            <Money amountNpr={budget.perPersonNpr} /> per person
          </p>
        </div>
        {budget.missing.length > 0 && (
          <p className="text-[11px] text-muted">
            Not included, because no sourced rate has been added: {budget.missing.join(", ")}.
          </p>
        )}
      </div>
    </div>
  );
}
