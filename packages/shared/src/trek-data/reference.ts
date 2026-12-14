import type { SourceCitation } from "./source.js";

export const EIGHT_THOUSANDERS_TOTAL = 14;

export interface PeakFactInfo {
  name: string;
  heightM: number;
  worldRank: number;
  borders: string;
  firstAscent: { date: string; climbers: string };
  firstWinterAscent: { date: string; climbers: string } | null;
  source: SourceCitation;
}

export interface CityTransferInfo {
  options: Array<{ mode: string; duration: string }>;
  source: SourceCitation | null;
}
