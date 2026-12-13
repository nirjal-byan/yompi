import { COLORS } from "../lib/engine/constants";

const css = (color: number) => `#${color.toString(16).padStart(6, "0")}`;
const INK = css(COLORS.ink);

export function Compass() {
  return (
    <svg
      viewBox="0 0 48 48"
      width="52"
      height="52"
      aria-hidden
      className="pointer-events-none absolute top-[104px] right-3 hidden rounded-xl border border-border bg-surface shadow-sm sm:block"
    >
      <path
        d="M24 5l5 19-5 3-5-3z"
        fill={css(COLORS.peakGiant)}
        stroke={INK}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M24 43l-5-19 5-3 5 3z"
        fill={css(COLORS.paper)}
        stroke={INK}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M5 24l19-5 3 5-3 5z"
        fill={css(COLORS.trail)}
        stroke={INK}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M43 24l-19 5-3-5 3-5z"
        fill={css(COLORS.paper)}
        stroke={INK}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <text
        x="24"
        y="5"
        textAnchor="middle"
        fontSize="7"
        fontWeight="700"
        fill={INK}
        fontFamily="monospace"
      >
        N
      </text>
    </svg>
  );
}
