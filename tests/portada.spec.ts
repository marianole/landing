import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ordenEsperado = [
  "inicio",
  "conocenos",
  "servicios",
  "proceso",
  "experiencia",
  "preguntas",
  "contacto",
];

test.describe("portada", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("tiene un solo título principal", async ({ page }) => {
    await expect(page.locator("h1")).toHaveCount(1);
  });

  test("muestra las siete secciones en orden", async ({ page }) => {
    const ids = await page.locator("main > section").evaluateAll((nodos) => nodos.map((n) => n.id));
    expect(ids).toEqual(ordenEsperado);
  });

  test("no tiene scroll horizontal", async ({ page }) => {
    const desborda = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(desborda).toBe(false);
  });

  test("no tiene problemas serios de accesibilidad", async ({ page }) => {
    const resultado = await new AxeBuilder({ page }).analyze();
    const graves = resultado.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(graves).toEqual([]);
  });
});
