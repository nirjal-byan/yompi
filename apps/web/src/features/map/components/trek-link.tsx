import Link from "next/link";
import type { TrekSummary } from "@yompi/shared";
import { formatDays } from "@/features/treks/lib/format";

export function TrekLink({ trek }: { trek: TrekSummary }) {
  return (
    <Link
      href={`/treks/${trek.slug}`}
      className="mt-4 flex items-center justify-between gap-3 border-2 border-foreground bg-primary/30 px-3 py-2.5 text-sm hover:bg-primary/50"
    >
      <span>
        <span className="block font-mono text-[10px] uppercase">Trek on Yompi</span>
        <span className="font-semibold">{trek.name}</span>{" "}
        <span className="text-muted">· {formatDays(trek)}</span>
      </span>
      <span aria-hidden>→</span>
    </Link>
  );
}
