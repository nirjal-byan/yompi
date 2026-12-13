import type { ReactNode } from "react";

export type MascotPose = "wave" | "point" | "think" | "oops" | "scout";

const INK = "#3b2a20";
const FUR = "#fdf6ec";
const INNER_EAR = "#f6b8b0";
const PACK = "#f5a524";
const PACK_DARK = "#d9860f";
const SHOULDER = { left: "M40 98", right: "M80 98" } as const;

function Limb({ d }: { d: string }) {
  return (
    <>
      <path d={d} stroke={INK} strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d={d} stroke={FUR} strokeWidth="6.5" strokeLinecap="round" fill="none" />
    </>
  );
}

function Eyes({ wide = false }: { wide?: boolean }) {
  if (wide) {
    return (
      <g>
        <circle cx="50" cy="60" r="6" fill="white" stroke={INK} strokeWidth="2" />
        <circle cx="70" cy="60" r="6" fill="white" stroke={INK} strokeWidth="2" />
        <circle cx="50" cy="61" r="2.5" fill={INK} />
        <circle cx="70" cy="61" r="2.5" fill={INK} />
      </g>
    );
  }

  return (
    <g className="mascot-blink">
      <circle cx="50" cy="60" r="3.6" fill={INK} />
      <circle cx="70" cy="60" r="3.6" fill={INK} />
      <circle cx="51" cy="58.8" r="1.1" fill="white" />
      <circle cx="71" cy="58.8" r="1.1" fill="white" />
    </g>
  );
}

function Binoculars() {
  return (
    <g>
      <rect x="39" y="52" width="19" height="15" rx="6" fill={INK} />
      <rect x="62" y="52" width="19" height="15" rx="6" fill={INK} />
      <rect x="55" y="56" width="10" height="6" fill={INK} />
      <circle cx="48.5" cy="59.5" r="4.2" fill="#7fc4e8" />
      <circle cx="71.5" cy="59.5" r="4.2" fill="#7fc4e8" />
    </g>
  );
}

const MOUTH: Record<MascotPose, ReactNode> = {
  wave: (
    <path d="M54 72q6 6 12 0" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
  ),
  point: (
    <path d="M54 72q6 6 12 0" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
  ),
  think: <path d="M55 73h10" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />,
  oops: <ellipse cx="60" cy="74" rx="3.5" ry="4.5" fill={INK} />,
  scout: (
    <path d="M55 73q5 3 10 0" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
  ),
};

const ARMS: Record<MascotPose, ReactNode> = {
  wave: (
    <>
      <Limb d={`${SHOULDER.left}Q32 108 34 118`} />
      <g className="mascot-wave">
        <Limb d={`${SHOULDER.right}Q96 90 98 70`} />
      </g>
    </>
  ),
  point: (
    <>
      <Limb d={`${SHOULDER.left}Q32 108 34 118`} />
      <g className="mascot-point">
        <Limb d={`${SHOULDER.right}Q96 96 110 92`} />
      </g>
    </>
  ),
  think: (
    <>
      <Limb d={`${SHOULDER.left}Q32 108 34 118`} />
      <Limb d={`${SHOULDER.right}Q86 84 68 76`} />
    </>
  ),
  oops: (
    <>
      <Limb d={`${SHOULDER.left}Q28 86 36 72`} />
      <Limb d={`${SHOULDER.right}Q92 86 84 72`} />
    </>
  ),
  scout: (
    <>
      <Limb d={`${SHOULDER.left}Q34 84 44 66`} />
      <Limb d={`${SHOULDER.right}Q86 84 76 66`} />
    </>
  ),
};

function Props({ pose }: { pose: MascotPose }) {
  if (pose === "think") {
    return (
      <g className="mascot-bob" fill="none" stroke={INK} strokeWidth="2">
        <circle cx="94" cy="30" r="3" fill="white" />
        <circle cx="102" cy="20" r="5" fill="white" />
        <path d="M100 17q0-4 4-4t3 4q-1 3-4 4" strokeLinecap="round" />
        <circle cx="103" cy="25" r="0.8" fill={INK} />
      </g>
    );
  }
  if (pose === "oops") {
    return <path d="M96 46q4 7 0 10-4-3 0-10z" fill="#7fc4e8" stroke={INK} strokeWidth="1.6" />;
  }
  if (pose === "point") {
    return (
      <g stroke={PACK} strokeWidth="2.5" strokeLinecap="round">
        <path d="M108 80l5-4M111 92h6M108 104l5 4" />
      </g>
    );
  }
  return null;
}

export function MascotSvg({
  pose = "wave",
  className = "",
}: {
  pose?: MascotPose;
  className?: string;
}) {
  const droopy = pose === "oops";

  return (
    <svg
      viewBox="0 0 120 140"
      role="img"
      aria-hidden
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse cx="60" cy="136" rx="30" ry="3.5" fill={INK} opacity="0.12" />

      <g className="mascot-ear mascot-ear-left" style={droopy ? { rotate: "-24deg" } : undefined}>
        <ellipse cx="42" cy="26" rx="9" ry="22" fill={FUR} stroke={INK} strokeWidth="2.5" />
        <ellipse cx="42" cy="28" rx="4.5" ry="14" fill={INNER_EAR} />
      </g>
      <g className="mascot-ear mascot-ear-right" style={droopy ? { rotate: "24deg" } : undefined}>
        <ellipse cx="78" cy="26" rx="9" ry="22" fill={FUR} stroke={INK} strokeWidth="2.5" />
        <ellipse cx="78" cy="28" rx="4.5" ry="14" fill={INNER_EAR} />
      </g>

      <rect
        x="27"
        y="88"
        width="20"
        height="32"
        rx="7"
        fill={PACK}
        stroke={INK}
        strokeWidth="2.5"
      />
      <rect x="31" y="100" width="12" height="8" rx="2" fill={PACK_DARK} />

      <ellipse cx="48" cy="130" rx="11" ry="6" fill={FUR} stroke={INK} strokeWidth="2.5" />
      <ellipse cx="72" cy="130" rx="11" ry="6" fill={FUR} stroke={INK} strokeWidth="2.5" />
      <ellipse cx="60" cy="108" rx="24" ry="24" fill={FUR} stroke={INK} strokeWidth="2.5" />
      <path d="M40 92q-2 14 2 22M80 92q2 14-2 22" stroke={PACK} strokeWidth="3" fill="none" />

      {ARMS[pose]}

      <ellipse cx="60" cy="62" rx="30" ry="26" fill={FUR} stroke={INK} strokeWidth="2.5" />
      <circle cx="41" cy="70" r="4.5" fill={INNER_EAR} opacity="0.8" />
      <circle cx="79" cy="70" r="4.5" fill={INNER_EAR} opacity="0.8" />
      {pose === "scout" ? <Binoculars /> : <Eyes wide={pose === "oops"} />}
      <path d="M57 66h6l-3 3.5z" fill={INK} />
      {MOUTH[pose]}

      <Props pose={pose} />
    </svg>
  );
}
