"use client";

import { useState } from "react";
import type { ConditionCategory, ConditionInfo } from "@yompi/shared";
import { Dropdown } from "@/components/ui/dropdown";
import { CATEGORY_LABEL, ConditionCard } from "./condition-card";

const ALL = "ALL";

const CATEGORY_OPTIONS: Array<{ value: ConditionCategory | typeof ALL; label: string }> = [
  { value: ALL, label: "All reports" },
  ...(Object.entries(CATEGORY_LABEL) as Array<[ConditionCategory, string]>).map(
    ([value, label]) => ({ value, label }),
  ),
];

export function ConditionsExplorer({ conditions }: { conditions: ConditionInfo[] }) {
  const [category, setCategory] = useState<ConditionCategory | typeof ALL>(ALL);

  const visible = conditions.filter(
    (condition) => category === ALL || condition.category === category,
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 text-sm font-semibold sm:max-w-xs">
        Type
        <Dropdown
          variant="field"
          label="Report type"
          value={category}
          options={CATEGORY_OPTIONS}
          onChange={setCategory}
        />
      </div>

      {visible.length === 0 ? (
        <p className="border border-border-soft bg-surface p-6 text-sm text-muted rounded-xl">
          No reports of this type.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((condition) => (
            <li key={condition.slug}>
              <ConditionCard condition={condition} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
