import { describe, expect, it } from "vitest";
import { mapsUrl } from "./maps-url";

describe("mapsUrl", () => {
  it("searches Google Maps for the stay and its place in Nepal", () => {
    expect(mapsUrl({ name: "Snow View Lodge", place: "Ghorepani" })).toBe(
      "https://www.google.com/maps/search/?api=1&query=Snow%20View%20Lodge%2C%20Ghorepani%2C%20Nepal",
    );
  });
});
