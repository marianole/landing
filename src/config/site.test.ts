import { describe, expect, it } from "vitest";
import { site, siteUrl } from "./site";

describe("site", () => {
  it("exports the agency and mascot name", () => {
    expect(site.name).toBe("Cuddie");
  });

  it("returns a valid URL even when the domain is a placeholder", () => {
    const url = siteUrl();
    expect(["http:", "https:"]).toContain(url.protocol);
  });
});
