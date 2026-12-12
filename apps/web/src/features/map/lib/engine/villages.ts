import type { Graphics } from "pixi.js";
import { SCENE_UNITS_PER_DEGREE } from "./relief";
import {
  HILLS_TOP,
  TERAI_TOP,
  inRing,
  nearestRangeDegrees,
  northFraction,
  seeded,
} from "./scenery";
import { drawHouse } from "./sprites";
import type { Marker } from "./types";

interface HousePlacement {
  dx: number;
  dy: number;
  roof: number;
}

interface PlotPlacement {
  dx: number;
  dy: number;
  width: number;
  height: number;
}

export interface Village {
  x: number;
  y: number;
  houses: HousePlacement[];
  plots: PlotPlacement[];
}

const GRID_DEGREES = 0.4;
const TERAI_SPAWN_CHANCE = 0.85;
const HILLS_SPAWN_CHANCE = 0.35;
const MOUNTAIN_CLEARANCE_DEGREES = 0.55;
const MIN_HOUSE_PX = 6;
const MAX_HOUSE_PX = 20;
const ROOFS = [0xb23a2e, 0xc9573f, 0xffb43e, 0x4f9fc6];
const PALETTE = {
  plaza: 0xe6d3a3,
  plazaEdge: 0xc4ab74,
  plotA: 0x8fc66a,
  plotB: 0xb7de86,
  plotEdge: 0x6f9f4f,
  trunk: 0x7a5238,
  crown: 0x4c9a45,
};

export function buildVillages(boundary: number[][], peaks: Marker[]): Village[] {
  const step = GRID_DEGREES * SCENE_UNITS_PER_DEGREE;
  const villages: Village[] = [];

  for (const ring of boundary) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < ring.length; i += 2) {
      minX = Math.min(minX, ring[i]);
      maxX = Math.max(maxX, ring[i]);
      minY = Math.min(minY, ring[i + 1]);
      maxY = Math.max(maxY, ring[i + 1]);
    }

    for (let gx = Math.floor(minX / step); gx <= maxX / step; gx++) {
      for (let gy = Math.floor(minY / step); gy <= maxY / step; gy++) {
        const seed = gx * 7919 + gy * 104729;
        const x = (gx + 0.2 + seeded(seed + 1) * 0.6) * step;
        const y = (gy + 0.2 + seeded(seed + 2) * 0.6) * step;
        if (!inRing(x, y, ring)) continue;
        if (nearestRangeDegrees(x, y, peaks) < MOUNTAIN_CLEARANCE_DEGREES) continue;

        const zone = northFraction(x, y, ring);
        if (zone >= HILLS_TOP) continue;
        if (seeded(seed) > (zone < TERAI_TOP ? TERAI_SPAWN_CHANCE : HILLS_SPAWN_CHANCE)) continue;

        const count = 3 + Math.floor(seeded(seed + 3) * 3);
        const houses = Array.from({ length: count }, (_, i) => ({
          dx: (seeded(seed + 10 + i) - 0.5) * 3.2,
          dy: (seeded(seed + 20 + i) - 0.5) * 1.6,
          roof: ROOFS[Math.floor(seeded(seed + 30 + i) * ROOFS.length)],
        })).sort((a, b) => a.dy - b.dy);
        const plots = Array.from({ length: 2 }, (_, i) => ({
          dx: (i === 0 ? -1 : 1) * (2.6 + seeded(seed + 40 + i)),
          dy: 1.2 + seeded(seed + 50 + i) * 0.8,
          width: 2.2 + seeded(seed + 60 + i),
          height: 1.4 + seeded(seed + 70 + i) * 0.6,
        }));

        villages.push({ x, y, houses, plots });
      }
    }
  }

  return villages.sort((a, b) => a.y - b.y);
}

export function drawVillages(g: Graphics, villages: Village[], pixel: number): void {
  const gridPx = (0.1 * SCENE_UNITS_PER_DEGREE) / pixel;
  const unit = Math.min(MAX_HOUSE_PX, Math.max(MIN_HOUSE_PX, gridPx * 0.4)) * pixel;

  for (const village of villages) {
    g.ellipse(village.x, village.y + unit * 0.4, unit * 3, unit * 1.3);
  }
  g.fill({ color: PALETTE.plaza }).stroke({ width: pixel, color: PALETTE.plazaEdge });

  for (const village of villages) {
    for (const plot of village.plots) {
      const x = village.x + plot.dx * unit - (plot.width * unit) / 2;
      const y = village.y + plot.dy * unit;
      g.rect(x, y, plot.width * unit, plot.height * unit);
    }
  }
  g.fill({ color: PALETTE.plotB }).stroke({ width: pixel, color: PALETTE.plotEdge });

  for (const village of villages) {
    for (const plot of village.plots) {
      const x = village.x + plot.dx * unit - (plot.width * unit) / 2;
      const y = village.y + plot.dy * unit;
      for (let row = 0; row < 2; row++) {
        g.rect(
          x,
          y + row * 2 * ((plot.height * unit) / 4),
          plot.width * unit,
          (plot.height * unit) / 4,
        );
      }
    }
  }
  g.fill({ color: PALETTE.plotA });

  for (const village of villages) {
    g.rect(village.x + unit * 2.1, village.y + unit * 0.2, unit * 0.18, unit * 0.5);
  }
  g.fill({ color: PALETTE.trunk });
  for (const village of villages) g.circle(village.x + unit * 2.2, village.y, unit * 0.55);
  g.fill({ color: PALETTE.crown });

  for (const village of villages) {
    for (const house of village.houses) {
      drawHouse(
        g,
        village.x + house.dx * unit,
        village.y + house.dy * unit + unit,
        unit * 1.1,
        unit * 0.85,
        house.roof,
        pixel,
      );
    }
  }
}
