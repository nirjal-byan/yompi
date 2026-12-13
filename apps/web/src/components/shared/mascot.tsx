import type { ReactNode } from "react";
import { MascotSvg, type MascotPose } from "./mascot-svg";

export type { MascotPose };

export function Mascot({
  pose = "wave",
  className = "h-28 w-24",
}: {
  pose?: MascotPose;
  className?: string;
}) {
  return <MascotSvg pose={pose} className={`mascot-bob shrink-0 select-none ${className}`} />;
}

export function SpeechBubble({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative rounded-2xl border border-border-soft bg-surface px-4 py-3 text-sm shadow-sm before:absolute before:top-1/2 before:-left-[7px] before:size-3 before:-translate-y-1/2 before:rotate-45 before:border-b before:border-l before:border-border-soft before:bg-surface max-sm:before:hidden ${className}`}
    >
      {children}
    </div>
  );
}

export function MascotSays({
  title,
  pose = "wave",
  children,
  action,
  className = "",
}: {
  title?: string;
  pose?: MascotPose;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mascot-pop flex flex-col items-center gap-3 sm:flex-row ${className}`}>
      <Mascot pose={pose} />
      <SpeechBubble className="flex flex-col gap-2">
        {title && <p className="font-semibold">{title}</p>}
        <div className="text-muted">{children}</div>
        {action}
      </SpeechBubble>
    </div>
  );
}
