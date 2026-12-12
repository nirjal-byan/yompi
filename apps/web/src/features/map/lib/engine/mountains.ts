import type { Graphics } from "pixi.js";
import { SPACE } from "../projection";
import { COLORS } from "./constants";
import { SCENE_UNITS_PER_DEGREE } from "./relief";
import { inRing } from "./scenery";
import type { Marker } from "./types";
import { type SceneRect, rectHas } from "./viewport";

export interface RangePeak {
  x: number;
  y: number;
  elevationM: number;
  scale: number;
}

type Point = [number, number];

const MIN_ELEVATION_M = 3500;
const SNOW_LINE_M = 4800;
const MIN_SIZE_PX = 12;
const SIZE_SPAN_PX = 22;
const ELEVATION_SPAN_M = 5500;
const GRID_DEGREES = 0.1;
const RIDGE_STEP_DEGREES = 0.085;
const RIDGE_ROWS = [0.7, 0.8, 0.9];
const RIDGE_SKIP_CHANCE = 0.1;
const RIDGE_BASE_ELEVATION_M = 4900;
const RIDGE_ELEVATION_SPAN_M = 2000;
const MIN_ZOOM_FACTOR = 0.55;
const MAX_ZOOM_FACTOR = 1.4;
const ZOOM_FACTOR_DIVISOR_PX = 14;

const COLOR = {
  rockLit: 0xb59a82,
  rockShade: 0x7b5f50,
  skirtLit: 0x6faa55,
  skirtShade: 0x4b7d3b,
  snowLit: 0xffffff,
  snowShade: 0xd3e0ee,
};

function seeded(seed: number): number {
  const value = Math.sin(seed * 31.4159) * 43758.5453;
  return value - Math.floor(value);
}

function lerp(a: Point, b: Point, t: number): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

export function buildRange(peaks: Marker[]): RangePeak[] {
  const items: RangePeak[] = [];

  peaks.forEach((peak, index) => {
    if (peak.elevationM < MIN_ELEVATION_M) return;

    const cx = peak.x * SPACE;
    const cy = peak.y * SPACE;
    const above = peak.elevationM - MIN_ELEVATION_M;
    const reach = (0.08 + (0.02 * above) / 1000) * SCENE_UNITS_PER_DEGREE;
    const count = Math.round(3 + above / 450);

    items.push({ x: cx, y: cy, elevationM: peak.elevationM, scale: 1 });
    for (let i = 1; i < count; i++) {
      const angle = seeded(index * 41 + i) * Math.PI * 2;
      const distance = reach * Math.sqrt(seeded(index * 53 + i));
      items.push({
        x: cx + Math.cos(angle) * distance,
        y: cy + Math.sin(angle) * distance * 0.8,
        elevationM: peak.elevationM * (0.6 + 0.35 * seeded(index * 67 + i)),
        scale: 0.55 + 0.35 * seeded(index * 79 + i),
      });
    }
  });

  return items.sort((a, b) => a.y - b.y);
}

export function buildNorthernRange(boundary: number[][]): RangePeak[] {
  const ring = boundary.reduce(
    (largest, next) => (next.length > largest.length ? next : largest),
    [],
  );
  const step = RIDGE_STEP_DEGREES * SCENE_UNITS_PER_DEGREE;
  const items: RangePeak[] = [];
  if (ring.length === 0) return items;

  let minX = Infinity;
  let maxX = -Infinity;
  for (let i = 0; i < ring.length; i += 2) {
    minX = Math.min(minX, ring[i]);
    maxX = Math.max(maxX, ring[i]);
  }

  for (let gx = Math.floor(minX / step); gx <= maxX / step; gx++) {
    for (const [row, zone] of RIDGE_ROWS.entries()) {
      const seed = gx * 15485 + row * 32452;
      const x = (gx + seeded(seed)) * step;
      const { south, north } = verticalSpan(x, ring);
      if (south <= north || seeded(seed + 1) < RIDGE_SKIP_CHANCE) continue;

      const wobble = (seeded(seed + 2) - 0.5) * 0.05;
      const y = south - (zone + wobble) * (south - north);
      if (!inRing(x, y, ring)) continue;

      const height = (zone - RIDGE_ROWS[0]) / (1 - RIDGE_ROWS[0]);
      items.push({
        x,
        y,
        elevationM:
          RIDGE_BASE_ELEVATION_M + RIDGE_ELEVATION_SPAN_M * height + seeded(seed + 3) * 500,
        scale: 0.7 + 0.3 * seeded(seed + 4),
      });
    }
  }

  return items;
}

export function verticalSpan(x: number, ring: number[]): { south: number; north: number } {
  let south = -Infinity;
  let north = Infinity;

  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    if (ring[j] > x === ring[i] > x) continue;

    const crossing =
      ring[j + 1] + ((x - ring[j]) * (ring[i + 1] - ring[j + 1])) / (ring[i] - ring[j]);
    south = Math.max(south, crossing);
    north = Math.min(north, crossing);
  }

  return { south, north };
}

export function zoomFactor(pixel: number): number {
  const gridPx = (GRID_DEGREES * SCENE_UNITS_PER_DEGREE) / pixel;

  return Math.min(MAX_ZOOM_FACTOR, Math.max(MIN_ZOOM_FACTOR, gridPx / ZOOM_FACTOR_DIVISOR_PX));
}

export function drawRange(
  g: Graphics,
  allItems: RangePeak[],
  pixel: number,
  area: SceneRect,
): void {
  const items = allItems.filter((item) => rectHas(area, item.x, item.y));
  if (items.length === 0) return;

  const factor = zoomFactor(pixel);
  const batches = {
    rockLit: [] as number[][],
    rockShade: [] as number[][],
    skirtLit: [] as number[][],
    skirtShade: [] as number[][],
    snowLit: [] as number[][],
    snowShade: [] as number[][],
    outline: [] as number[][],
    ridge: [] as number[][],
  };

  for (const item of items) {
    const reachPx = Math.min(1, Math.max(0, (item.elevationM - 3000) / ELEVATION_SPAN_M));
    const h = (MIN_SIZE_PX + SIZE_SPAN_PX * reachPx) * item.scale * factor * pixel;
    const w = h * 0.9;
    const { x, y } = item;

    const left: Point = [x - w * 0.62, y];
    const apex: Point = [x - w * 0.04, y - h];
    const mid: Point = [x + w * 0.06, y];
    const shoulder: Point = [x + w * 0.22, y - h * 0.62];
    const crest: Point = [x + w * 0.34, y - h * 0.7];
    const right: Point = [x + w * 0.62, y];

    batches.rockLit.push([...left, ...apex, ...mid]);
    batches.rockShade.push([...apex, ...shoulder, ...crest, ...right, ...mid]);
    batches.skirtLit.push([...left, ...lerp(left, apex, 0.24), ...lerp(mid, apex, 0.24), ...mid]);
    batches.skirtShade.push([
      ...mid,
      ...lerp(mid, apex, 0.24),
      ...lerp(right, crest, 0.3),
      ...right,
    ]);

    if (item.elevationM >= SNOW_LINE_M) {
      const reach = Math.min(0.5, 0.3 + (0.2 * (item.elevationM - SNOW_LINE_M)) / 3500);
      const litMid = lerp(lerp(apex, left, reach), lerp(apex, mid, reach), 0.5);
      batches.snowLit.push([
        ...apex,
        ...lerp(apex, left, reach),
        litMid[0],
        litMid[1] + h * 0.1,
        ...lerp(apex, mid, reach),
      ]);
      batches.snowShade.push([
        ...apex,
        ...shoulder,
        ...lerp(shoulder, mid, reach * 0.9),
        ...lerp(apex, mid, reach),
      ]);
    }

    batches.outline.push([...left, ...apex, ...shoulder, ...crest, ...right]);
    batches.ridge.push([...apex, ...lerp(apex, mid, 0.88)]);
  }

  const fills: Array<[number[][], number]> = [
    [batches.rockLit, COLOR.rockLit],
    [batches.rockShade, COLOR.rockShade],
    [batches.skirtLit, COLOR.skirtLit],
    [batches.skirtShade, COLOR.skirtShade],
    [batches.snowLit, COLOR.snowLit],
    [batches.snowShade, COLOR.snowShade],
  ];

  for (const [polys, color] of fills) {
    if (polys.length === 0) continue;

    for (const points of polys) g.poly(points, true);
    g.fill({ color });
  }

  for (const points of batches.outline) {
    g.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
  }
  g.stroke({ width: 1.2 * pixel, color: COLORS.ink, alpha: 0.85, join: "round" });

  for (const points of batches.ridge) g.moveTo(points[0], points[1]).lineTo(points[2], points[3]);
  g.stroke({ width: pixel, color: COLORS.ink, alpha: 0.35 });
}
