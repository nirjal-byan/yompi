import { COLORS } from "../lib/engine/constants";

export type LayerIconKey =
  "all" | "treks" | "peaks" | "lakes" | "passes" | "trails" | "places" | "rivers";

const css = (color: number) => `#${color.toString(16).padStart(6, "0")}`;
const INK = css(COLORS.ink);
const OUTLINE = { stroke: INK, strokeWidth: 1.5, strokeLinejoin: "round" } as const;

const ICONS: Record<LayerIconKey, React.ReactNode> = {
  all: (
    <>
      <rect x="3" y="3" width="6" height="6" fill={css(COLORS.trail)} {...OUTLINE} />
      <rect x="11" y="3" width="6" height="6" fill={css(COLORS.lake)} {...OUTLINE} />
      <rect x="3" y="11" width="6" height="6" fill={css(COLORS.peak)} {...OUTLINE} />
      <rect x="11" y="11" width="6" height="6" fill={css(COLORS.trek)} {...OUTLINE} />
    </>
  ),
  treks: (
    <>
      <path d="M5 17V3" stroke={INK} strokeWidth="2" />
      <path d="M5 3l11 4.5L5 12z" fill={css(COLORS.trek)} {...OUTLINE} />
    </>
  ),
  peaks: <path d="M10 3l7.5 13.5h-15z" fill={css(COLORS.peak)} {...OUTLINE} />,
  lakes: (
    <>
      <circle cx="10" cy="10" r="6.5" fill={css(COLORS.lake)} {...OUTLINE} />
      <circle cx="8" cy="8" r="1.8" fill={css(COLORS.paper)} />
    </>
  ),
  passes: <path d="M3 4.5h14L10 16.5z" fill={css(COLORS.paper)} {...OUTLINE} />,
  trails: <rect x="4" y="4" width="12" height="12" fill={css(COLORS.trail)} {...OUTLINE} />,
  rivers: (
    <path
      d="M3 6c4-3 5 3 8 1s3 4 6 2M3 13c4-3 5 3 8 1s3 4 6 2"
      fill="none"
      stroke={css(COLORS.riverEdge)}
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  ),
  places: (
    <path
      d="M10 2.5l7.5 7.5-7.5 7.5L2.5 10z"
      fill={INK}
      stroke={css(COLORS.paper)}
      strokeWidth="1.25"
    />
  ),
};

export function LayerIcon({ name, active = false }: { name: LayerIconKey; active?: boolean }) {
  return (
    <span className={active ? "bg-background p-0.5" : "p-0.5"}>
      <svg
        viewBox="0 0 20 20"
        width="18"
        height="18"
        aria-hidden
        className="shrink-0 transition-transform duration-150 group-hover:scale-110 motion-reduce:transition-none"
      >
        {ICONS[name]}
      </svg>
    </span>
  );
}
