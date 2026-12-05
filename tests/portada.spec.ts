import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const ordenEsperado = [
  "inicio",
  "conocenos",
  "servicios",
  "proceso",
  "experiencia",
  "preguntas",
  "contacto",
];

/** Desplaza la página sin animación y espera a que se procese el scroll. */
async function desplazarA(page: Page, y: number) {
  await page.evaluate((destino) => window.scrollTo({ top: destino, behavior: "instant" }), y);
  await page.waitForFunction((destino) => Math.round(window.scrollY) === destino, y);
}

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

  test("los enlaces del encabezado llevan a secciones que existen", async ({ page }) => {
    const destinos = await page
      .locator("header a")
      .evaluateAll((enlaces) => enlaces.map((a) => a.getAttribute("href")));
    expect(destinos.length).toBeGreaterThan(0);
    for (const destino of destinos) {
      expect(destino).toMatch(/^#/);
      await expect(page.locator(`main ${destino}`)).toHaveCount(1);
    }
  });

  test("el botón del encabezado se puede usar con teclado", async ({ page }) => {
    const boton = page.getByRole("banner").getByRole("link", { name: "Agendá una charla" });
    await expect(boton).toBeVisible();
    await boton.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#contacto$/);
  });

  test("el encabezado se esconde al bajar y vuelve al subir", async ({ page }) => {
    const cabecera = page.getByRole("banner");
    const bordeInferior = async () => {
      const caja = await cabecera.boundingBox();
      return caja ? caja.y + caja.height : Number.POSITIVE_INFINITY;
    };
    await desplazarA(page, 400);
    await desplazarA(page, 900);
    await expect.poll(bordeInferior).toBeLessThanOrEqual(0);
    await desplazarA(page, 600);
    await expect.poll(bordeInferior).toBeGreaterThan(0);
  });

  test("con movimiento reducido el encabezado no se esconde", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const cabecera = page.getByRole("banner");
    await desplazarA(page, 400);
    await desplazarA(page, 900);
    await expect(cabecera).toBeInViewport();
    const caja = await cabecera.boundingBox();
    expect(caja?.y ?? -1).toBeGreaterThanOrEqual(0);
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
