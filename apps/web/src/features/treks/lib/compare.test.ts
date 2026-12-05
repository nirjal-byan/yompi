import { describe, expect, it } from "vitest";
import { compareHref, parseCompareSlugs } from "./compare";

const known = ["a-trek", "b-trek", "c-trek", "d-trek"];

describe("parseCompareSlugs", () => {
  it("keeps known slugs in the order given", () => {
    expect(parseCompareSlugs("b-trek,a-trek", known)).toEqual(["b-trek", "a-trek"]);
  });

  it("drops unknown and repeated slugs", () => {
    expect(parseCompareSlugs("a-trek,nope,a-trek", known)).toEqual(["a-trek"]);
  });

  it("allows at most three treks", () => {
    expect(parseCompareSlugs("a-trek,b-trek,c-trek,d-trek", known)).toHaveLength(3);
  });

  it("returns nothing without a parameter", () => {
    expect(parseCompareSlugs(undefined, known)).toEqual([]);
  });
});

describe("compareHref", () => {
  it("joins the slugs into the compare page link", () => {
    expect(compareHref(["a-trek", "b-trek"])).toBe("/treks/compare?treks=a-trek,b-trek");
  });
});
