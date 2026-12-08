import { PEAK_FACTS } from "../data/eight-thousanders";
import { EVEREST_NAME } from "../lib/engine/constants";

const WIDTH = 240;
const HEIGHT = 120;
const GROUND = 104;
const MAX_RISE = 88;
const SNOW_LINE_M = 4500;
const INK = "#3b2a26";
const TICK_STEP_M = 2000;

function mountain(cx: number, rise: number, halfWidth: number, elevationM: number) {
  const apex = [cx, GROUND - rise] as const;
  const left = [cx - halfWidth, GROUND] as const;
  const right = [cx + halfWidth, GROUND] as const;
  const foot = [cx + halfWidth * 0.12, GROUND] as const;
  const capReach = elevationM >= SNOW_LINE_M ? 0.3 + (0.2 * (elevationM - SNOW_LINE_M)) / 4000 : 0;
  const at = (to: readonly [number, number], t: number) =>
    `${apex[0] + (to[0] - apex[0]) * t},${apex[1] + (to[1] - apex[1]) * t}`;

  return { apex, left, right, foot, capReach, at };
}

export function PeakClimb({ name, elevationM }: { name: string; elevationM: number }) {
  const everestM = PEAK_FACTS[EVEREST_NAME]?.heightM ?? 8849;
  const rise = Math.max(14, (Math.min(elevationM, everestM) / everestM) * MAX_RISE);
  const peak = mountain(150, rise, rise * 0.62, elevationM);
  const ghost = mountain(150, MAX_RISE, MAX_RISE * 0.62, everestM);
  const ticks = Array.from(
    { length: Math.floor(everestM / TICK_STEP_M) },
    (_, i) => (i + 1) * TICK_STEP_M,
  );
  const percent = Math.round((elevationM / everestM) * 100);

  return (
    <figure className="mt-4 border-t border-border-soft pt-4">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`${name} stands ${elevationM.toLocaleString("en-US")} metres, ${percent}% of Everest's height`}
        className="w-full"
      >
        {ticks.map((tick) => {
          const y = GROUND - (tick / everestM) * MAX_RISE;
          return (
            <g key={tick}>
              <line x1="34" x2={WIDTH} y1={y} y2={y} stroke="#e0d6bb" strokeDasharray="3 3" />
              <text x="0" y={y + 3} fontSize="8" fill={INK} fontFamily="monospace">
                {(tick / 1000).toFixed(0)} km
              </text>
            </g>
          );
        })}
        <polygon
          points={`${ghost.apex.join(",")} ${ghost.right.join(",")} ${ghost.left.join(",")}`}
          fill="none"
          stroke={INK}
          strokeOpacity="0.35"
          strokeDasharray="4 3"
        />
        <polygon
          points={`${peak.apex.join(",")} ${peak.left.join(",")} ${peak.foot.join(",")}`}
          fill="#a98574"
        />
        <polygon
          points={`${peak.apex.join(",")} ${peak.foot.join(",")} ${peak.right.join(",")}`}
          fill="#6b4f43"
        />
        {peak.capReach > 0 && (
          <>
            <polygon
              points={`${peak.apex.join(",")} ${peak.at(peak.left, peak.capReach)} ${peak.at(peak.foot, peak.capReach * 0.8)}`}
              fill="#fff"
            />
            <polygon
              points={`${peak.apex.join(",")} ${peak.at(peak.foot, peak.capReach * 0.8)} ${peak.at(peak.right, peak.capReach)}`}
              fill="#dbe6f1"
            />
          </>
        )}
        <polygon
          points={`${peak.apex.join(",")} ${peak.right.join(",")} ${peak.left.join(",")}`}
          fill="none"
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <line x1="34" x2={WIDTH} y1={GROUND} y2={GROUND} stroke={INK} strokeWidth="2" />
        <text x="0" y={GROUND + 12} fontSize="8" fill={INK} fontFamily="monospace">
          Sea level
        </text>
        <text
          x={WIDTH}
          y="10"
          textAnchor="end"
          fontSize="8"
          fill={INK}
          fillOpacity="0.6"
          fontFamily="monospace"
        >
          Everest {everestM.toLocaleString("en-US")} m
        </text>
      </svg>
      <figcaption className="text-xs text-muted">
        {percent}% of Everest&apos;s height, measured from sea level.
      </figcaption>
    </figure>
  );
}
