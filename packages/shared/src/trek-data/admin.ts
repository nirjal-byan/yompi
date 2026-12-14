export const ADMIN_RESOURCES = [
  "treks",
  "permits",
  "costs",
  "stays",
  "conditions",
  "itinerary",
] as const;
export type AdminResource = (typeof ADMIN_RESOURCES)[number];

export interface AttentionItem {
  resource: AdminResource;

  slug: string | null;
  label: string;
  message: string;
}

export interface AdminOverview {
  counts: Record<AdminResource, number>;
  attention: AttentionItem[];
}
