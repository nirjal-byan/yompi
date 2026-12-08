import type { Graphics } from "pixi.js";
import { SPACE, WORLD_SCALE } from "../projection";
import type { Marker } from "./types";

export const SCENE_UNITS_PER_DEGREE = (Math.PI / 180) * WORLD_SCALE * SPACE;
const EDGE_PX = 2.5;
const HILLS_PER_PEAK = 6;
const SIDES = 7;

interface Tier {
  minElevationM: number;
  baseDegrees: number;
  degreesPerKm: number;
  fill: number;
  edge: number;
  chevrons: boolean;
}

const TIERS: Tier[] = [
  {
    minElevationM: 2500,
    baseDegrees: 0.05,
    degreesPerKm: 0.016,
    fill: 0xc7cc90,
    edge: 0x8f9a5c,
    chevrons: true,
  },
  {
    minElevationM: 4500,
    baseDegrees: 0.032,
    degreesPerKm: 0.013,
    fill: 0xa58a76,
    edge: 0x6d5648,
    chevrons: false,
  },
  {
    minElevationM: 5500,
    baseDegrees: 0.018,
    degreesPerKm: 0.014,
    fill: 0xffffff,
    edge: 0x9fb4c8,
    chevrons: false,
  },
];

const CHEVRON_FILL = 0x9aa56a;
const CHEVRON_EDGE = 0x6f7a45;

function seeded(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

function tierRadius(tier: Tier, elevationM: number): number {
  const degrees = tier.baseDegrees + (tier.degreesPerKm * (elevationM - tier.minElevationM)) / 1000;
  return degrees * SCENE_UNITS_PER_DEGREE;
}

function drawLumps(g: Graphics, peak: Marker, index: number, radius: number, grow: number): void {
  const cx = peak.x * SPACE;
  const cy = peak.y * SPACE;

  g.regularPoly(cx, cy, radius + grow, SIDES, seeded(index) * Math.PI);
  for (let lump = 1; lump <= 2; lump++) {
    const angle = seeded(index * 3 + lump) * Math.PI * 2;
    g.regularPoly(
      cx + Math.cos(angle) * radius * 0.7,
      cy + Math.sin(angle) * radius * 0.7,
      radius * 0.7 + grow,
      SIDES,
      angle,
    );
  }
}

function drawChevrons(
  g: Graphics,
  peak: Marker,
  index: number,
  radius: number,
  pixel: number,
): void {
  const cx = peak.x * SPACE;
  const cy = peak.y * SPACE;

  for (let i = 0; i < HILLS_PER_PEAK; i++) {
    const angle = seeded(index * 17 + i) * Math.PI * 2;
    const distance = radius * (0.35 + seeded(index * 29 + i) * 0.6);
    const x = cx + Math.cos(angle) * distance;
    const y = cy + Math.sin(angle) * distance;
    const half = 5 * pixel;

    g.poly([x, y - 6 * pixel, x + half, y + 2 * pixel, x - half, y + 2 * pixel], true);
  }
  g.fill({ color: CHEVRON_FILL }).stroke({ width: pixel, color: CHEVRON_EDGE, join: "round" });
}

export function drawRelief(g: Graphics, peaks: Marker[], pixel: number): void {
  for (const tier of TIERS) {
    const members = peaks
      .map((peak, index) => ({ peak, index }))
      .filter(({ peak }) => peak.elevationM >= tier.minElevationM);

    for (const { peak, index } of members) {
      drawLumps(g, peak, index, tierRadius(tier, peak.elevationM), EDGE_PX * pixel);
    }
    g.fill({ color: tier.edge });

    for (const { peak, index } of members) {
      drawLumps(g, peak, index, tierRadius(tier, peak.elevationM), 0);
    }
    g.fill({ color: tier.fill });

    if (!tier.chevrons) continue;
    for (const { peak, index } of members) {
      drawChevrons(g, peak, index, tierRadius(tier, peak.elevationM), pixel);
    }
  }
}
