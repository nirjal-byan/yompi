import type { StayInfo } from "@yompi/shared";

const MAPS_SEARCH_URL = "https://www.google.com/maps/search/?api=1&query=";

export function mapsUrl({ name, place }: Pick<StayInfo, "name" | "place">): string {
  return `${MAPS_SEARCH_URL}${encodeURIComponent(`${name}, ${place}, Nepal`)}`;
}
