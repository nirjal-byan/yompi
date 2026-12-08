import { Container, Graphics } from "pixi.js";
import { SPACE, project } from "../projection";
import {
  BOUNDARY_THIN_PX,
  COLORS,
  LAND_DEPTH_PX,
  LINE_REDRAW_MAX_RATIO,
  LINE_REDRAW_MIN_RATIO,
  LINE_REDRAW_SETTLED_TOLERANCE,
  TRAIL_THIN_PX,
} from "./constants";
import { thinPoints } from "./math";
import type { MapModel, TrailModel } from "./types";

export interface LineView {
  zoom: number;
  zoomRatio: number;
  trailsOn: boolean;
  selectedId: string | null;
  isolatedId: string | null;
}

const GRATICULE = { west: 76, east: 93, south: 22, north: 33 };

const TRAIL_STROKE = { cap: "round", join: "bevel" } as const;

export class VectorLayer {
  private readonly lines = new Graphics();
  private readonly highlight = new Graphics();
  private drawnAtZoom = 0;

  constructor(private readonly model: MapModel) {}

  attachTo(scene: Container): void {
    scene.addChild(this.lines, this.highlight);
  }

  needsRedraw(zoom: number, settled: boolean): boolean {
    const ratio = this.drawnAtZoom > 0 ? zoom / this.drawnAtZoom : 0;
    const driftedTooFar = ratio < LINE_REDRAW_MIN_RATIO || ratio > LINE_REDRAW_MAX_RATIO;
    const settledOffScale = settled && Math.abs(ratio - 1) > LINE_REDRAW_SETTLED_TOLERANCE;

    return driftedTooFar || settledOffScale;
  }

  drawLines(view: LineView): void {
    const pixel = SPACE / view.zoom;
    this.drawnAtZoom = view.zoom;
    this.lines.clear();

    this.drawGraticule(view.zoomRatio, pixel);
    this.drawBoundary(pixel);
    if (view.trailsOn) this.drawTrails(pixel, view.isolatedId);
  }

  drawSelection(view: LineView): void {
    this.highlight.clear();
    if (!view.trailsOn || !view.selectedId) return;

    const selected = this.model.trails.filter((trail) => trail.id === view.selectedId);
    if (selected.length === 0) return;

    const pixel = SPACE / (this.drawnAtZoom || view.zoom);
    const paths = this.thinTrails(selected, pixel);

    this.traceTrails(this.highlight, paths);
    this.highlight.stroke({ width: 9 * pixel, color: COLORS.accent, alpha: 0.35, ...TRAIL_STROKE });
    this.traceTrails(this.highlight, paths);
    this.highlight.stroke({ width: 3 * pixel, color: COLORS.trail, ...TRAIL_STROKE });
  }

  private drawGraticule(zoomRatio: number, pixel: number): void {
    const step = zoomRatio < 4 ? 1 : zoomRatio < 12 ? 0.5 : 0.1;
    const west = project(GRATICULE.west, 0).x * SPACE;
    const east = project(GRATICULE.east, 0).x * SPACE;
    const south = project(0, GRATICULE.south).y * SPACE;
    const north = project(0, GRATICULE.north).y * SPACE;

    for (let lon = GRATICULE.west; lon <= GRATICULE.east; lon += step) {
      const x = project(lon, 0).x * SPACE;
      this.lines.moveTo(x, north).lineTo(x, south);
    }
    for (let lat = GRATICULE.south; lat <= GRATICULE.north; lat += step) {
      const y = project(0, lat).y * SPACE;
      this.lines.moveTo(west, y).lineTo(east, y);
    }

    this.lines.stroke({ width: pixel, color: COLORS.grid });
  }

  private drawBoundary(pixel: number): void {
    const depth = LAND_DEPTH_PX * pixel;
    const rings = this.model.boundary.map((ring) => thinPoints(ring, BOUNDARY_THIN_PX * pixel));

    for (const ring of rings) {
      const lowered = ring.map((value, index) => (index % 2 === 1 ? value + depth : value));
      this.lines
        .poly(lowered, true)
        .fill({ color: COLORS.landSide })
        .stroke({ width: 2.5 * pixel, color: COLORS.ink, join: "bevel" });
    }

    for (const ring of rings) {
      this.lines
        .poly(ring, true)
        .fill({ color: COLORS.land })
        .stroke({ width: 2.5 * pixel, color: COLORS.ink, join: "bevel" });
    }
  }

  private thinTrails(trails: TrailModel[], pixel: number): number[][] {
    return trails.flatMap((trail) =>
      trail.lines.map((line) => thinPoints(line.points, TRAIL_THIN_PX * pixel)),
    );
  }

  private traceTrails(target: Graphics, paths: number[][]): void {
    for (const points of paths) {
      target.moveTo(points[0], points[1]);
      for (let i = 2; i < points.length; i += 2) target.lineTo(points[i], points[i + 1]);
    }
  }

  private drawTrails(pixel: number, isolatedId: string | null): void {
    const trails = isolatedId
      ? this.model.trails.filter((trail) => trail.id === isolatedId)
      : this.model.trails;
    const paths = this.thinTrails(trails, pixel);

    this.traceTrails(this.lines, paths);
    this.lines.stroke({ width: 5 * pixel, color: COLORS.ink, ...TRAIL_STROKE });
    this.traceTrails(this.lines, paths);
    this.lines.stroke({ width: 3 * pixel, color: COLORS.trail, ...TRAIL_STROKE });
  }
}
