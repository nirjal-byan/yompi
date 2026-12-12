import type { Graphics } from "pixi.js";
import { SPACE } from "../projection";
import { SCENE_UNITS_PER_DEGREE } from "./relief";
import type { Marker } from "./types";

export type SceneryKind = "pine" | "oak" | "field" | "hill";

export interface SceneryItem {
  x: number;
  y: number;
  kind: SceneryKind;
  tone: number;
}

const GRID_DEGREES = 0.1;
const RANGE_MIN_ELEVATION_M = 3000;
const MOUNTAIN_CLEARANCE_DEGREES = 0.3;
const COARSE_STEP_DEGREES = 0.15;
export const TERAI_TOP = 0.2;
export const HILLS_TOP = 0.6;
const ZONE_JITTER = 0.08;
const DENSE_FROM_GRID_PX = 28;
const MOUND_STEPS = 8;
const MIN_SPRITE_PX = 5;
const MAX_SPRITE_PX = 22;

const PALETTE = {
  hill: 0x86bd5e,
  hillEdge: 0x5f9444,
  hillLight: 0xa6d676,
  trunk: 0x7a5238,
  pineDark: 0x2f6f3f,
  pineLight: 0x4f9a52,
  oakDark: 0x4c9a45,
  oakLight: 0x79c05a,
  fieldA: 0x8fc66a,
  fieldB: 0xb7de86,
  fieldEdge: 0x6f9f4f,
  pondEdge: 0x3f86a8,
  pond: 0x78bfe0,
  pondShine: 0xffffff,
};

export function seeded(seed: number): number {
  const value = Math.sin(seed * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

export function inRing(x: number, y: number, ring: number[]): boolean {
  let inside = false;

  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const crosses =
      ring[i + 1] > y !== ring[j + 1] > y &&
      x < ((ring[j] - ring[i]) * (y - ring[i + 1])) / (ring[j + 1] - ring[i + 1]) + ring[i];
    if (crosses) inside = !inside;
  }

  return inside;
}

export function nearestRangeDegrees(x: number, y: number, peaks: Marker[]): number {
  let nearest = Infinity;

  for (const peak of peaks) {
    if (peak.elevationM < RANGE_MIN_ELEVATION_M) continue;
    nearest = Math.min(nearest, Math.hypot(peak.x * SPACE - x, peak.y * SPACE - y));
  }

  return nearest / SCENE_UNITS_PER_DEGREE;
}

export function northFraction(x: number, y: number, ring: number[]): number {
  let south = -Infinity;
  let north = Infinity;

  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const x1 = ring[j];
    const y1 = ring[j + 1];
    const x2 = ring[i];
    const y2 = ring[i + 1];
    if (x1 > x === x2 > x) continue;

    const crossing = y1 + ((x - x1) * (y2 - y1)) / (x2 - x1);
    south = Math.max(south, crossing);
    north = Math.min(north, crossing);
  }

  return south > north ? (south - y) / (south - north) : 0.5;
}

function kindAt(zone: number, roll: number): SceneryKind | null {
  if (zone < TERAI_TOP) return roll < 0.5 ? "field" : roll < 0.68 ? "oak" : null;
  if (zone < HILLS_TOP) {
    if (roll < 0.34) return "hill";
    if (roll < 0.58) return "pine";

    return roll < 0.72 ? "oak" : null;
  }

  return zone < HILLS_TOP + 0.1 && roll < 0.14 ? "pine" : null;
}

export interface Scenery {
  coarse: SceneryItem[];
  fine: SceneryItem[];
}

export function buildScenery(boundary: number[][], peaks: Marker[]): Scenery {
  return {
    coarse: scatter(boundary, peaks, COARSE_STEP_DEGREES),
    fine: scatter(boundary, peaks, COARSE_STEP_DEGREES / 2),
  };
}

function scatter(boundary: number[][], peaks: Marker[], gridDegrees: number): SceneryItem[] {
  const step = gridDegrees * SCENE_UNITS_PER_DEGREE;
  const items: SceneryItem[] = [];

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
        const seed = gx * 92821 + gy * 68927;
        const x = (gx + 0.15 + seeded(seed) * 0.7) * step;
        const y = (gy + 0.15 + seeded(seed + 1) * 0.7) * step;
        if (!inRing(x, y, ring)) continue;

        if (nearestRangeDegrees(x, y, peaks) < MOUNTAIN_CLEARANCE_DEGREES) continue;

        const zone = northFraction(x, y, ring) + (seeded(seed + 4) - 0.5) * ZONE_JITTER;
        const kind = kindAt(zone, seeded(seed + 2));
        if (kind) items.push({ x, y, kind, tone: seeded(seed + 3) });
      }
    }
  }

  return items.sort((a, b) => a.y - b.y);
}

function mound(g: Graphics, cx: number, cy: number, rw: number, rh: number): void {
  const points: number[] = [];
  for (let step = 0; step <= MOUND_STEPS; step++) {
    const angle = Math.PI + (Math.PI * step) / MOUND_STEPS;
    points.push(cx + Math.cos(angle) * rw, cy + Math.sin(angle) * rh);
  }
  g.poly(points, true);
}

export function drawScenery(g: Graphics, scenery: Scenery, pixel: number): void {
  const gridPx = (GRID_DEGREES * SCENE_UNITS_PER_DEGREE) / pixel;
  const items = gridPx >= DENSE_FROM_GRID_PX ? scenery.fine : scenery.coarse;
  const size = Math.min(MAX_SPRITE_PX, Math.max(MIN_SPRITE_PX, gridPx * 0.85)) * pixel;
  const of = (kind: SceneryKind) => items.filter((item) => item.kind === kind);
  const fields = of("field");
  const pines = of("pine");
  const oaks = of("oak");
  const hills = of("hill");

  for (const item of fields) {
    const w = size * (1.5 + item.tone * 0.6);
    g.rect(item.x - w / 2, item.y - size * 0.4, w, size * 0.8);
  }
  g.fill({ color: PALETTE.fieldB }).stroke({ width: pixel, color: PALETTE.fieldEdge });

  for (const item of fields) {
    const w = size * (1.5 + item.tone * 0.6);
    for (let row = 0; row < 3; row += 2) {
      g.rect(item.x - w / 2, item.y - size * 0.4 + row * size * 0.27, w, size * 0.27);
    }
  }
  g.fill({ color: PALETTE.fieldA });

  for (const item of hills) mound(g, item.x, item.y + size * 0.2, size * 0.95, size * 0.7);
  g.fill({ color: PALETTE.hill }).stroke({ width: pixel, color: PALETTE.hillEdge });

  for (const item of hills)
    mound(g, item.x - size * 0.15, item.y + size * 0.05, size * 0.55, size * 0.4);
  g.fill({ color: PALETTE.hillLight });

  for (const item of [...pines, ...oaks]) {
    g.rect(item.x - size * 0.09, item.y, size * 0.18, size * 0.38);
  }
  g.fill({ color: PALETTE.trunk });

  for (const item of pines) {
    g.poly(
      [
        item.x,
        item.y - size * 0.95,
        item.x + size * 0.5,
        item.y + size * 0.1,
        item.x - size * 0.5,
        item.y + size * 0.1,
      ],
      true,
    );
  }
  g.fill({ color: PALETTE.pineDark });

  for (const item of pines) {
    g.poly(
      [
        item.x,
        item.y - size * 0.95,
        item.x + size * 0.28,
        item.y - size * 0.25,
        item.x - size * 0.5 * 0.55,
        item.y - size * 0.25,
      ],
      true,
    );
  }
  g.fill({ color: PALETTE.pineLight });

  for (const item of oaks) g.circle(item.x, item.y - size * 0.25, size * 0.42);
  g.fill({ color: PALETTE.oakDark });

  for (const item of oaks) g.circle(item.x - size * 0.12, item.y - size * 0.37, size * 0.24);
  g.fill({ color: PALETTE.oakLight });
}

export function drawPonds(g: Graphics, lakes: Marker[], pixel: number): void {
  const radius = 0.05 * SCENE_UNITS_PER_DEGREE;
  const edge = 2 * pixel;

  for (const lake of lakes)
    g.ellipse(lake.x * SPACE, lake.y * SPACE, radius + edge, radius * 0.7 + edge);
  g.fill({ color: PALETTE.pondEdge });

  for (const lake of lakes) g.ellipse(lake.x * SPACE, lake.y * SPACE, radius, radius * 0.7);
  g.fill({ color: PALETTE.pond });

  for (const lake of lakes) {
    g.ellipse(
      lake.x * SPACE - radius * 0.3,
      lake.y * SPACE - radius * 0.25,
      radius * 0.3,
      radius * 0.12,
    );
  }
  g.fill({ color: PALETTE.pondShine, alpha: 0.7 });
}
