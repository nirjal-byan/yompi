import { describe, expect, it } from "vitest";
import type { StayInfo } from "@yompi/shared";
import { destinations } from "./destinations";

const stay = (trekSlug: string) =>
  ({ trekSlug, trekName: trekSlug.toUpperCase(), region: "Annapurna" }) as StayInfo;

describe("destinations", () => {
  it("groups stays by trek, counts them and sorts by name", () => {
    expect(destinations([stay("b"), stay("a"), stay("b")])).toEqual([
      { slug: "a", name: "A", region: "Annapurna", stayCount: 1 },
      { slug: "b", name: "B", region: "Annapurna", stayCount: 2 },
    ]);
  });
});
