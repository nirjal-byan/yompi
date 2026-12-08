import type { Graphics } from "pixi.js";
import { SPACE, WORLD_SCALE } from "../projection";
import type { Marker } from "./types";

export const SCENE_UNITS_PER_DEGREE = (Math.PI / 180) * WORLD_SCALE * SPACE;

const HIGHLAND_MIN_ELEVATION_M = 2500;
const HIGHLAND_BASE_DEGREES = 0.2;
const HIGHLAND_DEGREES_PER_KM = 0.05;
const HIGHLAND_SIDES = 9;
const HIGHLAND_COLOR = 0x97c86e;

function seeded(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

export function drawHighland(g: Graphics, peaks: Marker[]): void {
  peaks.forEach((peak, index) => {
    if (peak.elevationM < HIGHLAND_MIN_ELEVATION_M) return;

    const degrees =
      HIGHLAND_BASE_DEGREES +
      (HIGHLAND_DEGREES_PER_KM * (peak.elevationM - HIGHLAND_MIN_ELEVATION_M)) / 1000;
    const radius = degrees * SCENE_UNITS_PER_DEGREE;
    const cx = peak.x * SPACE;
    const cy = peak.y * SPACE;

    g.regularPoly(cx, cy, radius, HIGHLAND_SIDES, seeded(index) * Math.PI);
    for (let lump = 1; lump <= 2; lump++) {
      const angle = seeded(index * 3 + lump) * Math.PI * 2;
      g.regularPoly(
        cx + Math.cos(angle) * radius * 0.7,
        cy + Math.sin(angle) * radius * 0.7,
        radius * 0.7,
        HIGHLAND_SIDES,
        angle,
      );
    }
  });

  g.fill({ color: HIGHLAND_COLOR });
}
