import type { Graphics } from "pixi.js";
import {
  COLORS,
  EIGHT_THOUSANDER_ELEVATION_M,
  EVEREST_NAME,
  HIGH_PEAK_ELEVATION_M,
  PRIORITY_PLACES,
} from "./constants";
import type { Marker } from "./types";

type Outline = { width: number; color: number; join: "round" };
type Point = [number, number];

const SNOW_LINE_M = 4500;
const HIGH_FACES = { lit: 0xffc45a, shade: 0xd98f1e };
const GIANT_FACES = { lit: 0xd25a49, shade: 0x9a2f25 };
const EVEREST_FACES = { lit: 0xffe27a, shade: 0xd9a928 };
const ROCK_FACES = { lit: 0xa98574, shade: 0x6b4f43 };
const SNOW_FACES = { lit: 0xffffff, shade: 0xdbe6f1 };
const ROOFS = [0xb23a2e, 0xffb43e, 0x4f9fc6];

function lerp(a: Point, b: Point, t: number): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function flat(...points: Point[]): number[] {
  return points.flat();
}

function peakFaces(marker: Marker): { lit: number; shade: number } {
  if (marker.name === EVEREST_NAME) return EVEREST_FACES;
  if (marker.elevationM >= EIGHT_THOUSANDER_ELEVATION_M) return GIANT_FACES;

  return marker.elevationM >= HIGH_PEAK_ELEVATION_M ? HIGH_FACES : ROCK_FACES;
}

export function drawPeak(g: Graphics, marker: Marker, scale: number, outline: Outline): void {
  const { screenX: x, screenY: y } = marker;
  const size = marker.radius * scale;
  const isEverest = marker.name === EVEREST_NAME;
  const faces = peakFaces(marker);

  const apex: Point = [x, y - size];
  const left: Point = [x - size * 1.05, y + size * 0.75];
  const right: Point = [x + size * 1.05, y + size * 0.75];
  const foot: Point = [x + size * 0.12, y + size * 0.75];

  if (isEverest) {
    g.circle(x, y + size * 0.1, size * 1.35)
      .fill({ color: COLORS.paper, alpha: 0.9 })
      .stroke({ width: 2, color: COLORS.peakEverest });
  }

  g.poly(flat(apex, left, foot), true).fill({ color: faces.lit });
  g.poly(flat(apex, foot, right), true).fill({ color: faces.shade });

  if (marker.elevationM >= SNOW_LINE_M) {
    const reach = Math.min(0.5, 0.28 + (0.22 * (marker.elevationM - SNOW_LINE_M)) / 4000);
    const capLeft = lerp(apex, left, reach);
    const capRight = lerp(apex, right, reach);
    const capFoot = lerp(apex, foot, reach);
    const dip = size * 0.2;
    const litMid = lerp(capLeft, capFoot, 0.5);
    const shadeMid = lerp(capFoot, capRight, 0.5);

    g.poly(flat(apex, capLeft, [litMid[0], litMid[1] + dip], capFoot), true).fill({
      color: SNOW_FACES.lit,
    });
    g.poly(flat(apex, capFoot, [shadeMid[0], shadeMid[1] + dip], capRight), true).fill({
      color: SNOW_FACES.shade,
    });
  }

  g.poly(flat(apex, right, left), true).stroke({
    ...outline,
    width: isEverest ? 2.5 : outline.width,
  });
  g.moveTo(apex[0], apex[1])
    .lineTo(foot[0], foot[1])
    .stroke({ width: 1, color: COLORS.ink, alpha: 0.5 });

  if (isEverest) {
    g.star(x, y - size * 1.75, 5, size * 0.55, size * 0.25)
      .fill({ color: COLORS.peakEverest })
      .stroke(outline);
  }
}

export function drawHouse(
  g: Graphics,
  cx: number,
  baseY: number,
  width: number,
  height: number,
  roof: number,
  strokeWidth = 1,
): void {
  const ink = { width: strokeWidth, color: COLORS.ink, join: "round" } as const;
  const wallTop = baseY - height;

  g.rect(cx - width / 2, wallTop, width, height)
    .fill({ color: COLORS.paper })
    .stroke(ink);
  g.poly(
    flat([cx - width * 0.65, wallTop], [cx, wallTop - width * 0.6], [cx + width * 0.65, wallTop]),
    true,
  )
    .fill({ color: roof })
    .stroke(ink);
  g.rect(cx - width * 0.14, baseY - height * 0.5, width * 0.28, height * 0.5).fill({
    color: COLORS.ink,
  });
}

export function drawTown(g: Graphics, marker: Marker, scale: number): void {
  const { screenX: x, screenY: y } = marker;
  const grand = PRIORITY_PLACES.has(marker.name);
  const size = marker.radius * scale * (grand ? 1.3 : 1);
  const baseY = y + size * 0.7;

  if (marker.kind === "GATEWAY") {
    drawHouse(g, x, baseY, size * 1.1, size * 0.9, COLORS.accent);
    return;
  }

  drawHouse(g, x - size * 1, baseY, size * 0.95, size * 0.7, ROOFS[1]);
  drawHouse(g, x + size * 1, baseY, size * 0.95, size * 0.7, ROOFS[2]);
  drawHouse(g, x, baseY + size * 0.1, size * 1.1, size * 1.15, ROOFS[0]);

  if (grand) {
    g.moveTo(x, baseY - size * 1.9)
      .lineTo(x, baseY - size * 2.9)
      .stroke({ width: 1.5, color: COLORS.ink });
    g.poly(
      flat([x, baseY - size * 2.9], [x + size * 0.9, baseY - size * 2.55], [x, baseY - size * 2.2]),
      true,
    )
      .fill({ color: COLORS.trek })
      .stroke({ width: 1, color: COLORS.ink, join: "round" });
  }
}
