import { Money } from "@/components/shared/money";
import { formatMetres } from "@/features/treks/lib/format";
import type { SavedStats } from "../lib/saved-stats";

const EMPTY = "—";

export function StatTiles({ stats }: { stats: SavedStats }) {
  const tiles = [
    { label: "Saved treks", value: stats.count },
    {
      label: "Highest point saved",
      value: stats.highestPointM ? formatMetres(stats.highestPointM) : EMPTY,
    },
    { label: "Longest saved trek", value: stats.longestDays ? `${stats.longestDays} days` : EMPTY },
    {
      label: "Estimated cost of all saved, per person",
      value: stats.estimatedCostNpr ? <Money amountNpr={stats.estimatedCostNpr} /> : EMPTY,
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map(({ label, value }) => (
        <div
          key={label}
          className="flex flex-col-reverse justify-end gap-1 rounded-2xl border border-border-soft px-4 py-3"
        >
          <dt className="text-xs font-medium text-muted">{label}</dt>
          <dd className="text-xl font-bold tracking-tight">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
