import { describe, expect, it } from "vitest";
import { site, siteUrl } from "./site";

describe("site", () => {
  it("exports the agency and mascot name", () => {
    expect(site.name).toBe("Wowi");
  });

  it("returns a valid URL even when the domain is a placeholder", () => {
    const url = siteUrl();
    expect(["http:", "https:"]).toContain(url.protocol);
  });
});

describe("contact links", () => {
  it("link to WhatsApp and email once the values are set", async () => {
    const { emailUrl, whatsappUrl } = await import("./site");
    expect(whatsappUrl()).toBe("https://wa.me/5491127770564");
    expect(emailUrl()).toBe("mailto:hola@wowi.com.ar");
  });

  it("are null while the values are placeholders", async () => {
    const { instagramUrl } = await import("./site");
    expect(instagramUrl()).toBeNull();
  });
});
