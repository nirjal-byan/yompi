import { Container, Graphics } from "pixi.js";
import { SPACE } from "../projection";
import {
  BOUNDARY_THIN_PX,
  RIVER_THIN_PX,
  COLORS,
  LAND_DEPTH_PX,
  LINE_REDRAW_MAX_RATIO,
  LINE_REDRAW_MIN_RATIO,
  LINE_REDRAW_SETTLED_TOLERANCE,
  TRAIL_THIN_PX,
} from "./constants";
import { thinPoints } from "./math";
import { type RangePeak, buildNorthernRange, buildRange, drawRange } from "./mountains";
import { type Ground, buildGround, drawGround } from "./ground";
import { type SceneRect, expandRect, rectContains } from "./viewport";
import { type Village, buildVillages, drawVillages } from "./villages";
import { type Scenery, buildScenery, drawPonds, drawScenery } from "./scenery";
import type { MapModel, Marker, TrailModel } from "./types";

export interface LineView {
  zoom: number;
  zoomRatio: number;
  trailsOn: boolean;
  selectedId: string | null;
  isolatedId: string | null;
  riversOn: boolean;
  viewport: SceneRect;
}

const COAST_WIDTH_PX = 2.5;
const DRAWN_AREA_MARGIN = 0.75;

function lower(ring: number[], depth: number): number[] {
  return ring.map((value, index) => (index % 2 === 1 ? value + depth : value));
}

const TRAIL_STROKE = { cap: "round", join: "bevel" } as const;

export class VectorLayer {
  private readonly land = new Graphics();
  private readonly relief = new Graphics();
  private readonly cover = new Graphics();
  private readonly coast = new Graphics();
  private readonly lines = new Graphics();
  private readonly highlight = new Graphics();
  private drawnAtZoom = 0;
  private drawnRect: SceneRect | null = null;

  private readonly peaks: Marker[];
  private readonly lakes: Marker[];
  private readonly scenery: Scenery;
  private readonly ground: Ground;
  private readonly villages: Village[];
  private readonly range: RangePeak[];

  constructor(private readonly model: MapModel) {
    this.peaks = model.markers.filter((marker) => marker.kind === "PEAK" && marker.elevationM > 0);
    this.lakes = model.markers.filter((marker) => marker.kind === "LAKE");
    this.scenery = buildScenery(model.boundary, this.peaks);
    this.ground = buildGround(model.boundary);
    this.villages = buildVillages(model.boundary, this.peaks);
    this.range = [...buildRange(this.peaks), ...buildNorthernRange(model.boundary)].sort(
      (a, b) => a.y - b.y,
    );
  }

  attachTo(scene: Container): void {
    scene.addChild(this.land, this.relief, this.cover, this.coast, this.lines, this.highlight);
  }

  needsRedraw(zoom: number, settled: boolean, viewport: SceneRect): boolean {
    const ratio = this.drawnAtZoom > 0 ? zoom / this.drawnAtZoom : 0;
    const driftedTooFar = ratio < LINE_REDRAW_MIN_RATIO || ratio > LINE_REDRAW_MAX_RATIO;
    const settledOffScale = settled && Math.abs(ratio - 1) > LINE_REDRAW_SETTLED_TOLERANCE;

    const leftDrawnArea = !this.drawnRect || !rectContains(this.drawnRect, viewport);

    return driftedTooFar || settledOffScale || leftDrawnArea;
  }

  drawLines(view: LineView): void {
    const pixel = SPACE / view.zoom;
    this.drawnAtZoom = view.zoom;
    const area = expandRect(view.viewport, DRAWN_AREA_MARGIN);
    this.drawnRect = area;
    this.land.clear();
    this.relief.clear();
    this.cover.clear();
    this.coast.clear();
    this.lines.clear();

    const rings = this.model.boundary.map((ring) => thinPoints(ring, BOUNDARY_THIN_PX * pixel));
    const depth = LAND_DEPTH_PX * pixel;

    this.drawLand(rings, depth, pixel);
    drawGround(this.relief, this.ground, pixel);
    drawScenery(this.relief, this.scenery, pixel, area);
    if (view.riversOn) this.drawRivers(pixel);
    drawVillages(this.relief, this.villages, pixel, area);
    drawPonds(this.relief, this.lakes, pixel, area);
    drawRange(this.relief, this.range, pixel, area);
    this.drawCover(rings, depth);
    this.drawCoast(rings, pixel);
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

  private drawRivers(pixel: number): void {
    if (this.model.rivers.length === 0) return;

    const paths = this.model.rivers.map((points) => thinPoints(points, RIVER_THIN_PX * pixel));

    this.traceTrails(this.relief, paths);
    this.relief.stroke({ width: 5 * pixel, color: COLORS.riverEdge, ...TRAIL_STROKE });
    this.traceTrails(this.relief, paths);
    this.relief.stroke({ width: 3 * pixel, color: COLORS.river, ...TRAIL_STROKE });
  }

  private drawLand(rings: number[][], depth: number, pixel: number): void {
    for (const ring of rings) {
      this.land
        .poly(lower(ring, depth), true)
        .fill({ color: COLORS.landSide })
        .stroke({ width: COAST_WIDTH_PX * pixel, color: COLORS.ink, join: "bevel" });
    }

    for (const ring of rings) this.land.poly(ring, true).fill({ color: COLORS.land });
  }

  private drawCover(rings: number[][], depth: number): void {
    const { world } = this.model;
    const padding = Math.max(world.maxX - world.minX, world.maxY - world.minY) * SPACE * 2;

    this.cover
      .rect(
        world.minX * SPACE - padding,
        world.minY * SPACE - padding,
        (world.maxX - world.minX) * SPACE + padding * 2,
        (world.maxY - world.minY) * SPACE + padding * 2,
      )
      .fill({ color: COLORS.sea });

    for (const ring of rings) {
      this.cover.poly(ring, true).cut();
      this.cover.poly(lower(ring, depth), true).cut();
    }
  }

  private drawCoast(rings: number[][], pixel: number): void {
    for (const ring of rings) {
      this.coast
        .poly(ring, true)
        .stroke({ width: COAST_WIDTH_PX * pixel, color: COLORS.ink, join: "bevel" });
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
