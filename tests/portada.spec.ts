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

  test("el título principal tiene el texto completo", async ({ page }) => {
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(
      page.getByRole("heading", { level: 1, name: "Hacemos la web de tu negocio" }),
    ).toBeVisible();
  });

  for (const ancho of [1390, 1440, 1920]) {
    test(`en ${ancho} px el título no se monta sobre la mascota`, async ({ page }, info) => {
      test.skip(info.project.name !== "escritorio", "Se mide en escritorio");
      await page.setViewportSize({ width: ancho, height: 1000 });
      const medidas = await page.evaluate(() => {
        const titulo = document.querySelector("h1");
        const escenario = document.querySelector("#inicio button")?.parentElement;
        if (!titulo || !escenario) return null;
        // Mide el texto visible (no la caja del H1 ni la copia para lectores) y la reserva de
        // la frase más larga de la palabra que cambia.
        const bordes: number[] = [];
        const recorrido = document.createTreeWalker(titulo, NodeFilter.SHOW_TEXT);
        for (let nodo = recorrido.nextNode(); nodo; nodo = recorrido.nextNode()) {
          if (nodo.parentElement?.closest(".solo-lectores")) continue;
          const rango = document.createRange();
          rango.selectNodeContents(nodo);
          bordes.push(rango.getBoundingClientRect().right);
        }
        titulo.querySelectorAll("[data-frase]").forEach((reserva) => {
          bordes.push(reserva.getBoundingClientRect().right);
        });
        return {
          finTexto: Math.max(...bordes),
          finColumna: titulo.getBoundingClientRect().right,
          inicioEscenario: escenario.getBoundingClientRect().left,
        };
      });
      if (!medidas) throw new Error("Falta el título o la mascota del Hero");
      expect(medidas.finTexto).toBeLessThanOrEqual(medidas.finColumna);
      expect(medidas.finTexto).toBeLessThanOrEqual(medidas.inicioEscenario);
    });
  }

  test("con movimiento reducido la palabra del título no cambia", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const palabra = page.locator("h1 [aria-hidden='true']").last();
    await expect(palabra).toHaveText("tu negocio.");
    await page.waitForTimeout(2500);
    await expect(palabra).toHaveText("tu negocio.");
  });

  test("la mascota se activa con teclado", async ({ page }) => {
    const mascota = page.getByRole("button", { name: /nuestro peluche con bufanda/ });
    await mascota.focus();
    await expect(mascota).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#inicio [aria-live='polite']")).toHaveText(/Holaaa/);
    await page.keyboard.press("Space");
    await expect(page.locator("#inicio [aria-live='polite']")).toHaveText("");
  });

  test("Conocenos se ve y los puntos cambian la escena", async ({ page }) => {
    const seccion = page.locator("#conocenos");
    await expect(seccion.getByRole("heading", { level: 2, name: /^Somos/ })).toBeVisible();
    await expect(seccion.getByText("Te escuchamos", { exact: true })).toBeVisible();
    const punto = seccion.getByRole("button", { name: "Ver escena 2: Trabajamos en equipo" });
    await punto.click();
    await expect(punto).toHaveAttribute("aria-pressed", "true");
    // Las escenas inactivas quedan ocultas para lectores (y transparentes en pantalla).
    await expect(
      seccion.locator("[aria-hidden='false']", { hasText: "Trabajamos en equipo" }),
    ).toHaveCount(1);
    await expect(seccion.locator("[aria-hidden='true']", { hasText: "Te escuchamos" })).toHaveCount(
      1,
    );
  });

  test("con movimiento reducido las escenas de Conocenos no pasan solas", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const primero = page.getByRole("button", { name: "Ver escena 1: Te escuchamos" });
    await expect(primero).toHaveAttribute("aria-pressed", "true");
    await page.waitForTimeout(4000);
    await expect(primero).toHaveAttribute("aria-pressed", "true");
  });

  test("Servicios muestra su título y tres tarjetas que llevan a Contacto", async ({ page }) => {
    const seccion = page.locator("#servicios");
    await expect(
      seccion.getByRole("heading", { level: 2, name: "Qué podemos hacer por tu marca." }),
    ).toBeVisible();
    await expect(seccion.locator("h2")).toHaveCount(1);
    const tarjetas = seccion.locator("article");
    await expect(tarjetas).toHaveCount(3);
    for (const tarjeta of await tarjetas.all()) {
      await expect(tarjeta.getByRole("heading", { level: 3 })).toBeVisible();
    }
    const enlaces = seccion.getByRole("link");
    await expect(enlaces).toHaveCount(3);
    for (const enlace of await enlaces.all()) {
      await expect(enlace).toHaveAttribute("href", "#contacto");
    }
  });

  test("los botones de Servicios se alcanzan con teclado", async ({ page }) => {
    const nombres = ["Quiero mi web", "Quiero renovarla", "Quiero que la cuiden"];
    const primero = page.locator("#servicios").getByRole("link", { name: nombres[0] });
    await primero.focus();
    await expect(primero).toBeFocused();
    for (const nombre of nombres.slice(1)) {
      await page.keyboard.press("Tab");
      await expect(page.locator("#servicios").getByRole("link", { name: nombre })).toBeFocused();
    }
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#contacto$/);
  });

  test("con movimiento reducido Servicios se ve completo", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const seccion = page.locator("#servicios");
    await seccion.scrollIntoViewIfNeeded();
    await expect(seccion.locator("[data-entrada]")).toHaveCount(0);
    for (const elemento of await seccion.locator("h2, p, article").all()) {
      await expect(elemento).toBeVisible();
      await expect(elemento).toHaveCSS("opacity", "1");
    }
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
