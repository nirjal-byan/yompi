import { Injectable } from "@nestjs/common";
import {
  type CostCategory,
  type CostInfo,
  type CostUnit,
  type ItineraryDayInfo,
  type PermitInfo,
  type PermitUnit,
  type SourceCitation,
  type TrekInfo,
  type TrekSummary,
  isStale,
} from "@yompi/shared";
import { PrismaService } from "../../infrastructure/database/prisma.service.js";
import { estimateCostPerPerson } from "./trek-cost.js";
import { toItineraryDayInfo } from "./trek-itinerary.js";
import { estimateDifficulty } from "./difficulty.js";

interface SourceColumns {
  sourceName: string;
  sourceUrl: string;
  verifiedAt: Date;
}

interface TrekRow extends SourceColumns {
  id: string;
  slug: string;
  name: string;
  region: string;
  minDays: number;
  maxDays: number;
  highestPointM: number | null;
  startPlace: string | null;
  endPlace: string | null;
  notes: string | null;
}

interface PermitRow extends SourceColumns {
  name: string;
  authority: string;
  appliesTo: string;
  amountNpr: number;
  unit: PermitUnit;
  notes: string | null;
}

interface CostRow extends SourceColumns {
  category: CostCategory;
  label: string;
  amountNpr: number;
  unit: CostUnit;
  trekId: string | null;
  notes: string | null;
}

export interface TrekContext {
  profileHighestM: number | null;

  highPassCount: number;
}

const NO_TRAIL_CONTEXT: TrekContext = { profileHighestM: null, highPassCount: 0 };

@Injectable()
export class TreksService {
  constructor(private readonly prisma: PrismaService) {}

  async listSummaries(): Promise<TrekSummary[]> {
    const [treks, costs] = await Promise.all([
      this.prisma.client.trek.findMany({
        select: {
          id: true,
          slug: true,
          name: true,
          region: true,
          minDays: true,
          maxDays: true,
          highestPointM: true,
          startPlace: true,
          endPlace: true,
          notes: true,
          trailId: true,
          mapFeatureId: true,
          permits: { select: { permit: { select: { amountNpr: true, unit: true } } } },
        },
        orderBy: { name: "asc" },
      }),
      this.prisma.client.costItem.findMany({
        select: { trekId: true, category: true, amountNpr: true, unit: true },
      }),
    ]);

    return treks.map(({ id, permits, ...trek }) => {
      const estimate = estimateCostPerPerson({
        days: trek.minDays,
        permits: permits.map(({ permit }) => permit),
        costs: costs
          .filter((cost) => cost.trekId === id || cost.trekId === null)
          .map((cost) => ({ ...cost, specific: cost.trekId === id })),
      });

      return {
        ...trek,
        estimatedCostNpr: estimate?.totalNpr ?? null,
        costBasis: estimate?.basis ?? null,
      };
    });
  }

  async findByTrailId(trailId: string, context: TrekContext): Promise<TrekInfo | null> {
    const treks = await this.prisma.client.$queryRaw<TrekRow[]>`
      SELECT id, slug, name, region, "minDays", "maxDays", "highestPointM", "startPlace", "endPlace", notes,
             "sourceName", "sourceUrl", "verifiedAt"
      FROM "Trek" WHERE "trailId" = ${trailId} LIMIT 1`;

    return treks.length ? this.buildInfo(treks[0], context) : null;
  }

  async listItinerary(slug: string): Promise<ItineraryDayInfo[]> {
    const trek = await this.prisma.client.trek.findUnique({
      where: { slug },
      select: {
        itinerary: { orderBy: { dayNumber: "asc" } },
        stays: { select: { name: true, place: true, tier: true, pricePerNightNpr: true } },
      },
    });

    return (trek?.itinerary ?? []).map((day) => toItineraryDayInfo(day, trek?.stays ?? []));
  }

  async findBySlug(slug: string): Promise<TrekInfo | null> {
    const treks = await this.prisma.client.$queryRaw<TrekRow[]>`
      SELECT id, slug, name, region, "minDays", "maxDays", "highestPointM", "startPlace", "endPlace", notes,
             "sourceName", "sourceUrl", "verifiedAt"
      FROM "Trek" WHERE slug = ${slug} LIMIT 1`;

    return treks.length ? this.buildInfo(treks[0], NO_TRAIL_CONTEXT) : null;
  }

  private async buildInfo(trek: TrekRow, context: TrekContext): Promise<TrekInfo> {
    const db = this.prisma.client;

    const permits = await db.$queryRaw<PermitRow[]>`
      SELECT p.name, p.authority, p."appliesTo", p."amountNpr", p.unit::text AS unit, p.notes,
             p."sourceName", p."sourceUrl", p."verifiedAt"
      FROM "Permit" p JOIN "TrekPermit" tp ON tp."permitId" = p.id
      WHERE tp."trekId" = ${trek.id} ORDER BY p.name`;
    const costs = await db.$queryRaw<CostRow[]>`
      SELECT category::text AS category, label, "amountNpr", unit::text AS unit, "trekId", notes,
             "sourceName", "sourceUrl", "verifiedAt"
      FROM "CostItem" WHERE "trekId" = ${trek.id} OR "trekId" IS NULL
      ORDER BY category, label`;

    return {
      slug: trek.slug,
      name: trek.name,
      region: trek.region,
      minDays: trek.minDays,
      maxDays: trek.maxDays,
      highestPointM: trek.highestPointM,
      startPlace: trek.startPlace,
      endPlace: trek.endPlace,
      notes: trek.notes,
      source: citation(trek),
      permits: permits.map(toPermit),
      costs: preferSpecific(costs.map((row) => toCost(row, trek.id))),
      difficulty: estimateDifficulty({
        highestPointM: trek.highestPointM ?? context.profileHighestM,
        maxDays: trek.maxDays,
        highPassCount: context.highPassCount,
      }),
    };
  }
}

function citation(row: SourceColumns): SourceCitation {
  return {
    name: row.sourceName,
    url: row.sourceUrl,
    verifiedAt: row.verifiedAt.toISOString().slice(0, 10),
    stale: isStale(row.verifiedAt),
  };
}

function toPermit(row: PermitRow): PermitInfo {
  return {
    name: row.name,
    authority: row.authority,
    appliesTo: row.appliesTo,
    amountNpr: row.amountNpr,
    unit: row.unit,
    notes: row.notes,
    source: citation(row),
  };
}

function toCost(row: CostRow, trekId: string): CostInfo {
  return {
    category: row.category,
    label: row.label,
    amountNpr: row.amountNpr,
    unit: row.unit,
    specific: row.trekId === trekId,
    notes: row.notes,
    source: citation(row),
  };
}

export function preferSpecific(costs: CostInfo[]): CostInfo[] {
  const specific = new Set(costs.filter((c) => c.specific).map((c) => c.category));
  return costs.filter((c) => c.specific || !specific.has(c.category));
}
