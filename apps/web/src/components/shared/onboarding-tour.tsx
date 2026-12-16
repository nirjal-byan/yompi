"use client";

import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { TOUR_STEPS } from "@/lib/tour-steps";
import { finishTour, isTourDone, subscribeToTour } from "@/lib/tour-store";
import { MascotSvg } from "./mascot-svg";
import { type TargetRect, useTargetRect } from "./use-target-rect";

const SKIPPED_ROUTES = ["/join", "/adventures"];
const CARD_WIDTH = 340;
const SPOTLIGHT_PADDING = 6;
const EDGE_MARGIN = 16;

function cardPosition(rect: TargetRect) {
  const centre = rect.left + rect.width / 2 - CARD_WIDTH / 2;
  const maxLeft = window.innerWidth - CARD_WIDTH - EDGE_MARGIN;

  return {
    top: rect.top + rect.height + SPOTLIGHT_PADDING + EDGE_MARGIN,
    left: Math.min(Math.max(centre, EDGE_MARGIN), maxLeft),
  };
}

function TourDialog() {
  const [index, setIndex] = useState(0);
  const step = TOUR_STEPS[index];
  const rect = useTargetRect(step.target);
  const isLast = index === TOUR_STEPS.length - 1;

  return (
    <div
      className="fixed inset-0 z-[55]"
      onKeyDown={(event) => event.key === "Escape" && finishTour()}
    >
      {rect ? (
        <div
          aria-hidden
          className="pointer-events-none fixed rounded-full shadow-[0_0_0_200vmax_rgb(0_0_0/0.6)] ring-4 ring-primary transition-all duration-500 ease-out motion-reduce:transition-none"
          style={{
            top: rect.top - SPOTLIGHT_PADDING,
            left: rect.left - SPOTLIGHT_PADDING,
            width: rect.width + SPOTLIGHT_PADDING * 2,
            height: rect.height + SPOTLIGHT_PADDING * 2,
          }}
        />
      ) : (
        <div aria-hidden className="fixed inset-0 bg-black/60" />
      )}

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        className={
          rect
            ? "fixed transition-all duration-500 ease-out motion-reduce:transition-none"
            : "fixed inset-0 m-auto h-fit"
        }
        style={{
          width: `min(${CARD_WIDTH}px, calc(100vw - ${EDGE_MARGIN * 2}px))`,
          ...(rect ? cardPosition(rect) : {}),
        }}
      >
        <div
          key={index}
          className="mascot-pop flex flex-col items-center gap-3 rounded-3xl bg-surface p-6 text-center shadow-2xl"
        >
          <span className="mascot-enter block w-28">
            <MascotSvg pose={step.pose} className="mascot-bob w-full" />
          </span>
          <h2 id="tour-title" className="text-xl font-bold tracking-tight">
            {step.title}
          </h2>
          <p className="text-sm text-muted">{step.text}</p>

          <div className="flex gap-1.5" aria-label={`Step ${index + 1} of ${TOUR_STEPS.length}`}>
            {TOUR_STEPS.map((item, dot) => (
              <span
                key={item.title}
                aria-hidden
                className={`h-2 rounded-full transition-all duration-300 ${
                  dot === index ? "w-6 bg-foreground" : "w-2 bg-border"
                }`}
              />
            ))}
          </div>

          <div className="mt-2 flex w-full items-center justify-between gap-2">
            <button
              type="button"
              onClick={finishTour}
              className="text-sm font-semibold text-muted underline underline-offset-4"
            >
              Skip
            </button>
            <div className="flex gap-2">
              {index > 0 && (
                <Button type="button" variant="outline" onClick={() => setIndex(index - 1)}>
                  Back
                </Button>
              )}
              <Button
                autoFocus
                type="button"
                onClick={() => (isLast ? finishTour() : setIndex(index + 1))}
              >
                {isLast ? "Let's go!" : "Next →"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OnboardingTour() {
  const pathname = usePathname();
  const done = useSyncExternalStore(subscribeToTour, isTourDone, () => true);

  if (done || SKIPPED_ROUTES.includes(pathname)) return null;
  return <TourDialog />;
}
