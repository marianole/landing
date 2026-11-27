import { describe, expect, it } from "vitest";
import { site, urlDelSitio } from "./site";

describe("site", () => {
  it("exporta el nombre de la agencia", () => {
    expect(site.nombre).toBe("XXXX");
  });

  it("usa una dirección válida aunque el dominio sea un marcador", () => {
    const url = urlDelSitio();
    expect(["http:", "https:"]).toContain(url.protocol);
  });
});
