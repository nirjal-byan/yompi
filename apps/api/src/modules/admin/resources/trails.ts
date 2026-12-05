import type { Database } from "./resource-definition.js";

const MARKER_KINDS = ["PEAK", "LAKE", "PASS", "GATEWAY", "CITY"];

export async function listMapFeatureNames(db: Database): Promise<string[]> {
  const rows = await db.$queryRaw<
    { name: string }[]
  >`SELECT DISTINCT name FROM "GeoFeature" WHERE kind::text = ANY(${MARKER_KINDS}::text[]) ORDER BY name`;

  return rows.map((row) => row.name);
}

export async function listTrailNames(db: Database): Promise<string[]> {
  const rows = await db.$queryRaw<
    { name: string }[]
  >`SELECT name FROM "GeoFeature" WHERE kind = 'TRAIL' ORDER BY name`;

  return rows.map((row) => row.name);
}
