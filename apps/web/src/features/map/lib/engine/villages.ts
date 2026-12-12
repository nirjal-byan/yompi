import type { Graphics } from "pixi.js";
import { COLORS } from "./constants";
import { SCENE_UNITS_PER_DEGREE } from "./relief";
import {
  HILLS_TOP,
  TERAI_TOP,
  groveNoise,
  inRing,
  nearestRangeDegrees,
  northFraction,
  seeded,
} from "./scenery";
import type { Marker } from "./types";
import { type SceneRect, rectHas } from "./viewport";

interface HousePlacement {
  dx: number;
  dy: number;
  scale: number;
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

const GRID_DEGREES = 0.28;
const TERAI_SPAWN_CHANCE = 0.75;
const HILLS_SPAWN_CHANCE = 0.6;
const VALLEY_MAX_GROVE = 0.5;
const MOUNTAIN_CLEARANCE_DEGREES = 0.5;
const MIN_HOUSE_PX = 6;
const MAX_HOUSE_PX = 20;
const SIZE_REFERENCE_DEGREES = 0.1;
const ROOFS = [0xb23a2e, 0xc9573f, 0xd9772f, 0x4f7fa8];
const PALETTE = {
  plaza: 0xe6d3a3,
  plazaEdge: 0xc4ab74,
  plotA: 0x8fc66a,
  plotB: 0xb7de86,
  plotEdge: 0x6f9f4f,
  terraceA: 0x6fae52,
  terraceB: 0x93cb68,
  wall: 0xfff6e0,
  wallShade: 0xe0cfa8,
  window: 0x6b8fb3,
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
        if (groveNoise(x, y) > VALLEY_MAX_GROVE) continue;

        const terai = zone < TERAI_TOP;
        if (seeded(seed) > (terai ? TERAI_SPAWN_CHANCE : HILLS_SPAWN_CHANCE)) continue;

        villages.push(layoutVillage(x, y, seed, terai));
      }
    }
  }

  return villages.sort((a, b) => a.y - b.y);
}

function layoutVillage(x: number, y: number, seed: number, terai: boolean): Village {
  const count = 5 + Math.floor(seeded(seed + 3) * 5);
  const houses = Array.from({ length: count }, (_, i) => {
    const row = i % 2;

    return {
      dx: (Math.floor(i / 2) - (count - 1) / 4) * 1.6 + (seeded(seed + 10 + i) - 0.5) * 0.5,
      dy: row * 1.5 + (seeded(seed + 20 + i) - 0.5) * 0.5,
      scale: 0.85 + seeded(seed + 30 + i) * 0.4,
      roof: ROOFS[Math.floor(seeded(seed + 40 + i) * ROOFS.length)],
    };
  }).sort((a, b) => a.dy - b.dy);

  const plots = terai
    ? Array.from({ length: 4 }, (_, i) => ({
        dx: (i % 2 === 0 ? -1 : 1) * (3.2 + seeded(seed + 50 + i)),
        dy: 0.6 + Math.floor(i / 2) * 1.5,
        width: 2.4 + seeded(seed + 60 + i),
        height: 1.3 + seeded(seed + 70 + i) * 0.5,
      }))
    : Array.from({ length: 3 }, (_, i) => ({
        dx: 0,
        dy: -1.4 - i * 0.9,
        width: 6.5 - i * 0.7,
        height: 0.9,
      }));

  return { x, y, houses, plots };
}

function plotRect(village: Village, plot: PlotPlacement, unit: number) {
  return {
    x: village.x + plot.dx * unit - (plot.width * unit) / 2,
    y: village.y + plot.dy * unit,
    w: plot.width * unit,
    h: plot.height * unit,
  };
}

export function drawVillages(
  g: Graphics,
  allVillages: Village[],
  pixel: number,
  area: SceneRect,
): void {
  const villages = allVillages.filter((village) => rectHas(area, village.x, village.y));
  if (villages.length === 0) return;

  const gridPx = (SIZE_REFERENCE_DEGREES * SCENE_UNITS_PER_DEGREE) / pixel;
  const unit = Math.min(MAX_HOUSE_PX, Math.max(MIN_HOUSE_PX, gridPx * 0.4)) * pixel;
  const edge = { width: pixel, color: PALETTE.plotEdge };

  for (const village of villages) {
    g.ellipse(village.x, village.y + unit * 0.9, unit * 4.2, unit * 1.9);
  }
  if (villages.length > 0)
    g.fill({ color: PALETTE.plaza }).stroke({ width: pixel, color: PALETTE.plazaEdge });

  const rects = villages.flatMap((village) =>
    village.plots.map((plot, index) => ({ ...plotRect(village, plot, unit), index })),
  );
  for (const rect of rects) g.rect(rect.x, rect.y, rect.w, rect.h);
  g.fill({ color: PALETTE.plotB }).stroke(edge);

  for (const rect of rects) {
    g.rect(rect.x, rect.y + rect.h * 0.25, rect.w, rect.h * 0.25);
    g.rect(rect.x, rect.y + rect.h * 0.75, rect.w, rect.h * 0.25);
  }
  g.fill({ color: PALETTE.plotA });

  for (const village of villages) {
    g.rect(village.x + unit * 4.4, village.y + unit * 0.3, unit * 0.18, unit * 0.55);
  }
  g.fill({ color: PALETTE.trunk });
  for (const village of villages) g.circle(village.x + unit * 4.5, village.y, unit * 0.65);
  g.fill({ color: PALETTE.crown });

  drawHouses(g, villages, unit, pixel);
}

function drawHouses(g: Graphics, villages: Village[], unit: number, pixel: number): void {
  const houses = villages.flatMap((village) =>
    village.houses.map((house) => {
      const w = unit * 1.15 * house.scale;
      const h = unit * 0.85 * house.scale;

      return {
        x: village.x + house.dx * unit,
        base: village.y + house.dy * unit + unit,
        w,
        h,
        roof: house.roof,
      };
    }),
  );

  for (const house of houses) g.rect(house.x - house.w / 2, house.base - house.h, house.w, house.h);
  g.fill({ color: PALETTE.wall });

  for (const house of houses) {
    g.rect(house.x + house.w * 0.12, house.base - house.h, house.w * 0.38, house.h);
  }
  g.fill({ color: PALETTE.wallShade });

  for (const roof of ROOFS) {
    const matching = houses.filter((item) => item.roof === roof);
    if (matching.length === 0) continue;

    for (const house of matching) {
      const top = house.base - house.h;
      g.poly(
        [
          house.x - house.w * 0.68,
          top + house.h * 0.08,
          house.x,
          top - house.w * 0.62,
          house.x + house.w * 0.68,
          top + house.h * 0.08,
        ],
        true,
      );
    }
    g.fill({ color: roof });
  }

  for (const house of houses) {
    g.rect(house.x - house.w * 0.3, house.base - house.h * 0.62, house.w * 0.2, house.h * 0.26);
  }
  g.fill({ color: PALETTE.window });

  for (const house of houses) {
    g.rect(house.x + house.w * 0.04, house.base - house.h * 0.5, house.w * 0.2, house.h * 0.5);
  }
  g.fill({ color: COLORS.ink });

  for (const house of houses) {
    const top = house.base - house.h;
    g.rect(house.x - house.w / 2, top, house.w, house.h);
    g.moveTo(house.x - house.w * 0.68, top + house.h * 0.08)
      .lineTo(house.x, top - house.w * 0.62)
      .lineTo(house.x + house.w * 0.68, top + house.h * 0.08)
      .closePath();
  }
  g.stroke({ width: pixel, color: COLORS.ink, alpha: 0.9, join: "round" });
}
