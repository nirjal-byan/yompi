import type { Graphics } from "pixi.js";
import { SCENE_UNITS_PER_DEGREE } from "./relief";
import { verticalSpan } from "./mountains";
import { SNOW_LINE_ZONE, TERAI_TOP, seeded } from "./scenery";

export interface Ground {
  hills: number[];
  snow: number[];
}

const STEP_DEGREES = 0.05;
const SNOW_OUTER_ZONE = 1.3;
const HILLS_OUTER_ZONE = 1.3;
const COLORS = {
  hills: 0x92c265,
  hillsEdge: 0x7fae55,
  snow: 0xf3f8fd,
  snowEdge: 0xbcd0e3,
};

function wobble(x: number, index: number): number {
  const wave = Math.sin(x * 0.00055) * 0.025 + Math.sin(x * 0.0017 + 1.7) * 0.018;

  return wave + (seeded(index * 3.7) - 0.5) * 0.05;
}

export function buildGround(boundary: number[][]): Ground {
  const ring = boundary.reduce(
    (largest, next) => (next.length > largest.length ? next : largest),
    [],
  );
  const hills: number[] = [];
  const snow: number[] = [];
  if (ring.length === 0) return { hills, snow };

  let minX = Infinity;
  let maxX = -Infinity;
  for (let i = 0; i < ring.length; i += 2) {
    minX = Math.min(minX, ring[i]);
    maxX = Math.max(maxX, ring[i]);
  }

  const step = STEP_DEGREES * SCENE_UNITS_PER_DEGREE;
  const columns: Array<{ x: number; south: number; north: number; index: number }> = [];
  for (let index = 0, x = minX; x <= maxX; index++, x += step) {
    const { south, north } = verticalSpan(x, ring);
    if (south > north) columns.push({ x, south, north, index });
  }

  const at = (column: (typeof columns)[number], zone: number) =>
    column.south - (zone + wobble(column.x, column.index)) * (column.south - column.north);
  const flat = (column: (typeof columns)[number], zone: number) =>
    column.south - zone * (column.south - column.north);

  for (const column of columns) hills.push(column.x, at(column, TERAI_TOP));
  for (const column of [...columns].reverse()) hills.push(column.x, flat(column, HILLS_OUTER_ZONE));

  for (const column of columns) snow.push(column.x, at(column, SNOW_LINE_ZONE));
  for (const column of [...columns].reverse()) snow.push(column.x, flat(column, SNOW_OUTER_ZONE));

  return { hills, snow };
}

export function drawGround(g: Graphics, ground: Ground, pixel: number): void {
  if (ground.hills.length === 0) return;

  g.poly(ground.hills, true)
    .fill({ color: COLORS.hills })
    .stroke({ width: 1.5 * pixel, color: COLORS.hillsEdge });
  g.poly(ground.snow, true)
    .fill({ color: COLORS.snow })
    .stroke({ width: 2 * pixel, color: COLORS.snowEdge });
}
