"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { dismissGuide, isGuideDismissed, subscribeToGuideDismissal } from "@/lib/guide-dismissal";
import { tipsForPath } from "@/lib/mascot-tips";
import { isTourDone, subscribeToTour } from "@/lib/tour-store";
import { MascotSvg } from "./mascot-svg";
import { useDragOffset } from "./use-drag-offset";

const HIDDEN_ROUTES = ["/admin"];
const OPEN_DELAY_MS = 1400;
const HOP_MS = 600;

function isHidden(pathname: string) {
  return pathname === "/" || HIDDEN_ROUTES.some((route) => pathname.startsWith(route));
}

export function MascotGuide() {
  const pathname = usePathname();
  const dismissed = useSyncExternalStore(subscribeToGuideDismissal, isGuideDismissed, () => true);
  const tourDone = useSyncExternalStore(subscribeToTour, isTourDone, () => false);
  const containerRef = useRef<HTMLDivElement>(null);
  const drag = useDragOffset(containerRef);
  const [visitedPath, setVisitedPath] = useState(pathname);
  const [tipIndex, setTipIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [hopping, setHopping] = useState(false);

  if (visitedPath !== pathname) {
    setVisitedPath(pathname);
    setTipIndex(0);
    setOpen(false);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => setOpen(true), OPEN_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  if (dismissed || !tourDone || isHidden(pathname)) return null;

  const tips = tipsForPath(pathname);
  const tip = tips[tipIndex % tips.length];

  function hop() {
    setHopping(true);
    window.setTimeout(() => setHopping(false), HOP_MS);
  }

  function nextStop() {
    hop();
    setTipIndex((index) => (index + 1) % tips.length);
  }

  function onMascotClick() {
    if (drag.consumeDrag()) return;
    if (!open) {
      hop();
      return setOpen(true);
    }
    nextStop();
  }

  return (
    <div
      ref={containerRef}
      className="fixed right-3 bottom-3 z-40 sm:right-5 sm:bottom-5"
      style={{ transform: `translate(${drag.offset.x}px, ${drag.offset.y}px)` }}
    >
      <div key={pathname} className="mascot-enter relative">
        {open && (
          <div
            key={tipIndex}
            role="status"
            className={cn(
              "mascot-pop absolute w-64 max-w-[calc(100vw-7rem)] rounded-2xl border border-border-soft bg-surface p-4 pr-8 text-sm shadow-lg",
              drag.nearLeft ? "left-full ml-2" : "right-full mr-2",
              drag.nearTop ? "top-2" : "bottom-6",
            )}
          >
            <p className="text-xs font-semibold text-accent">
              Stop {tipIndex + 1} of {tips.length}
            </p>
            <p className="mt-1">{tip.text}</p>
            <div className="mt-3 flex items-center gap-3 text-xs font-semibold">
              {tips.length > 1 && (
                <button type="button" onClick={nextStop} className="underline underline-offset-4">
                  Next stop
                </button>
              )}
              <button
                type="button"
                onClick={dismissGuide}
                className="text-muted underline underline-offset-4"
              >
                Hide me
              </button>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close tip"
              className="absolute top-2 right-2 grid size-6 place-items-center rounded-full text-muted hover:bg-surface-muted"
            >
              ×
            </button>
          </div>
        )}
        <button
          type="button"
          aria-label="Yompi, your travel guide. Drag to move, click for the next tip."
          data-hopping={hopping}
          onClick={onMascotClick}
          {...drag.handlers}
          className={cn(
            "mascot-hop block w-24 touch-none select-none drop-shadow-lg sm:w-28",
            drag.dragging ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          <MascotSvg pose={tip.pose} className="mascot-bob pointer-events-none w-full" />
        </button>
      </div>
    </div>
  );
}
