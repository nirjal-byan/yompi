import Link from "next/link";
import type { TrekSummary } from "@yompi/shared";
import { formatDays } from "@/features/treks/lib/format";

export function TrekLink({ trek }: { trek: TrekSummary }) {
  return (
    <Link
      href={`/treks/${trek.slug}`}
      className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-border bg-accent-soft px-3 py-2.5 text-sm hover:bg-accent-soft/60"
    >
      <span>
        <span className="block text-xs font-medium">Trek on Yompi</span>
        <span className="font-semibold">{trek.name}</span>{" "}
        <span className="text-muted">· {formatDays(trek)}</span>
      </span>
      <span aria-hidden>→</span>
    </Link>
  );
}
