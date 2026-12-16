"use client";

import { replayTour } from "@/lib/tour-store";

export function TourReplayButton() {
  return (
    <button type="button" onClick={replayTour} className="cursor-pointer underline">
      Take the tour
    </button>
  );
}
