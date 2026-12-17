import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Every 30 minutes from 9:00 to 17:30, like the real agenda. */
const times = Array.from({ length: 18 }, (_, i) => {
  const minutes = 9 * 60 + i * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
});

/** Today in Argentina (UTC-3), as "YYYY-MM-DD". */
function todayInArgentina() {
  return new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** Answers the availability API with every weekday slot after today (no real calendar). */
async function mockAvailability(page: Page) {
  await page.route("**/api/booking/availability**", (route) => {
    const month = new URL(route.request().url()).searchParams.get("month") ?? "";
    const [year, monthNumber] = month.split("-").map(Number);
    const days = new Date(Date.UTC(year ?? 0, monthNumber ?? 0, 0)).getUTCDate();
    const today = todayInArgentina();
    const slots: string[] = [];
    for (let day = 1; day <= days; day++) {
      const date = `${month}-${String(day).padStart(2, "0")}`;
      const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
      if (weekday === 0 || weekday === 6 || date <= today) continue;
      for (const time of times) slots.push(new Date(`${date}T${time}:00-03:00`).toISOString());
    }
    return route.fulfill({ json: { slots } });
  });
}

/**
 * Stands in for Cloudflare Turnstile (no network): the check passes at once with a fake token.
 * `fail: true` makes the script fail to load, as when it's blocked.
 */
async function mockTurnstile(page: Page, { fail = false } = {}) {
  await page.route("https://challenges.cloudflare.com/turnstile/**", (route) => {
    if (fail) return route.abort();
    return route.fulfill({
      contentType: "text/javascript",
      // Like the real one, a reset runs the check again and hands over a new token.
      body: `let pass = () => {};
      window.turnstile = {
        render(element, options) {
          pass = () => setTimeout(() => options.callback("test-token"), 0);
          pass();
          return "widget";
        },
        reset() { pass(); },
        remove() { pass = () => {}; },
      };`,
    });
  });
}

/** Opens the form step for the first free day at 10:00 and fills it in. */
async function fillForm(page: Page) {
  const booking = card(page);
  await (await firstFreeDay(page)).click();
  await booking.getByRole("button", { name: "10:00" }).click();
  await booking.getByRole("button", { name: "Continuar" }).click();
  await booking.getByLabel("Nombre y apellido").fill("Ana Pérez");
  await booking.getByLabel("WhatsApp").fill("11 2345 6789");
  await booking.getByLabel("Email").fill("ana@mail.com");
}

/** The booking card. */
function card(page: Page) {
  return page.locator("#contacto").locator("[data-step]");
}

/** Goes to the next month while the current one has no free days (e.g. on the last day). */
async function firstFreeDay(page: Page) {
  const days = card(page).locator("button:not([disabled])").filter({ hasText: /^\d+$/ });
  for (let i = 0; i < 3; i++) {
    await expect(card(page).locator("[aria-busy]")).toHaveCount(0);
    if ((await days.count()) > 0) return days.first();
    await card(page).getByRole("button", { name: "Mes siguiente" }).click();
  }
  return days.first();
}

test.describe("Contact without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("shows its heading, the talk rows and how to book", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#contacto");
    await expect(section).toHaveCSS("background-color", "rgb(168, 217, 28)");
    await expect(
      section.getByRole("heading", { level: 2, name: "Contanos tu idea." }),
    ).toBeVisible();
    for (const row of [
      "Qué tipo de web te conviene",
      "Plazos y un valor de referencia",
      "Ideas para tu marca",
    ]) {
      await expect(section.getByText(row)).toBeVisible();
    }
    // Text matching skips <noscript>, so read the paragraph directly.
    const noScript = section.locator("noscript p");
    await expect(noScript).toBeVisible();
    await expect(noScript).toHaveText(
      "Para reservar desde acá, probá con otro navegador o escribinos.",
    );
    await expect(section.getByText("¿Preferís escribirnos?")).toBeVisible();
    await expect(section.locator('a[href*="calendar.app.google"]')).toHaveCount(0);
  });
});

test.describe("Contact", () => {
  test("offers to try again when the times can't load", async ({ page }) => {
    let fail = true;
    await page.route("**/api/booking/availability**", (route) =>
      fail ? route.fulfill({ status: 503, json: { error: "unavailable" } }) : route.fallback(),
    );
    await page.goto("/#contacto");
    const booking = card(page);
    await expect(
      booking.getByText("No pudimos cargar los horarios. Probá de nuevo en un rato."),
    ).toBeVisible();
    // The month stays on top, and there's no link to another calendar.
    await expect(booking.getByRole("heading", { level: 3 })).toHaveText(/ de \d{4}$/);
    await expect(page.locator('#contacto a[href*="calendar.app.google"]')).toHaveCount(0);

    const retry = booking.getByRole("button", { name: "Reintentar" });
    const box = await retry.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    await retry.focus();
    await expect(retry).toHaveCSS("outline-style", "solid");

    fail = false;
    await mockAvailability(page);
    await page.keyboard.press("Enter");
    await expect(booking.getByText(/^No pudimos cargar los horarios/)).toHaveCount(0);
    await firstFreeDay(page);
    await expect(
      booking.locator("button:not([disabled])").filter({ hasText: /^\d+$/ }).first(),
    ).toBeVisible();
  });

  test("books a talk with the keyboard alone", async ({ page }) => {
    await mockAvailability(page);
    await mockTurnstile(page);
    let sent: Record<string, unknown> = {};
    await page.route("**/api/booking", (route) => {
      sent = route.request().postDataJSON() as Record<string, unknown>;
      return route.fulfill({ status: 201, json: { ok: true } });
    });
    await page.goto("/#contacto");
    const booking = card(page);

    const day = await firstFreeDay(page);
    await day.focus();
    await page.keyboard.press("Enter");
    // Focus moves to the step heading.
    await expect(booking.getByRole("heading", { level: 3 })).toBeFocused();
    await expect(booking.getByRole("heading", { level: 3 })).toHaveText(/^Horarios del /);

    await booking.getByRole("button", { name: "Continuar" }).focus();
    await page.keyboard.press("Enter");
    await expect(booking.getByText("Elegí un horario.")).toBeVisible();

    await booking.getByRole("button", { name: "11:00" }).focus();
    await page.keyboard.press("Enter");
    await expect(booking.getByRole("button", { name: "11:00" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await booking.getByRole("button", { name: "Continuar" }).focus();
    await page.keyboard.press("Enter");
    await expect(booking.getByRole("heading", { level: 3 })).toHaveText(
      /^Charla por videollamada · .+, 11:00 h$/,
    );

    await booking.getByLabel("Nombre y apellido").focus();
    await page.keyboard.type("Ana Pérez");
    await page.keyboard.press("Tab");
    await expect(booking.getByLabel("WhatsApp")).toBeFocused();
    await page.keyboard.type("11 2345 6789");
    await page.keyboard.press("Tab");
    await expect(booking.getByLabel("Email")).toBeFocused();
    await page.keyboard.type("ana.mail.com");
    await page.keyboard.press("Enter");
    await expect(booking.getByText("Al email le falta la @")).toBeVisible();
    await expect(booking.getByLabel("Email")).toBeFocused();

    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.type("ana@mail.com");
    await page.keyboard.press("Enter");
    await expect(booking.getByRole("heading", { level: 3, name: "¡Listo!" })).toBeFocused();
    await expect(booking.getByText(/a las 11:00 por videollamada/)).toBeVisible();
    await expect(booking.getByRole("img", { name: "La mascota festejando" })).toBeVisible();
    // The robot-check token goes with the form.
    expect(sent.turnstileToken).toBe("test-token");
  });

  test("never says it's booked unless the API answers 201 with ok", async ({ page }) => {
    await mockAvailability(page);
    await mockTurnstile(page);
    const answers = [
      { status: 200, json: { ok: true } },
      { status: 202, json: { ok: true } },
      { status: 201, json: {} },
      { status: 500, json: { error: "unavailable" } },
      { status: 503, json: { error: "unavailable" } },
    ];
    let next = 0;
    await page.route("**/api/booking", (route) => route.fulfill(answers[next++]));
    await page.goto("/#contacto");
    const booking = card(page);
    await fillForm(page);
    for (let i = 0; i < answers.length; i++) {
      await Promise.all([
        page.waitForResponse("**/api/booking"),
        booking.getByRole("button", { name: "Agendar reunión" }).click(),
      ]);
      await expect(booking.getByText(/^No pudimos agendar la charla/)).toBeVisible();
      await expect(booking.getByRole("heading", { name: "¡Listo!" })).toHaveCount(0);
      await expect(booking.getByRole("button", { name: "Agendar reunión" })).toBeEnabled();
    }
    expect(next).toBe(answers.length);
  });

  test("says when the robot check didn't pass", async ({ page }) => {
    await mockAvailability(page);
    await mockTurnstile(page);
    await page.route("**/api/booking", (route) =>
      route.fulfill({ status: 403, json: { error: "invalid" } }),
    );
    await page.goto("/#contacto");
    const booking = card(page);
    await fillForm(page);
    await booking.getByRole("button", { name: "Agendar reunión" }).click();
    await expect(
      booking.getByText("No pudimos confirmar que no sos un robot. Probá de nuevo."),
    ).toBeVisible();
    await expect(booking.getByRole("heading", { name: "¡Listo!" })).toHaveCount(0);
  });

  test("says it couldn't book when the robot check can't load", async ({ page }) => {
    await mockAvailability(page);
    await mockTurnstile(page, { fail: true });
    let calls = 0;
    await page.route("**/api/booking", (route) => {
      calls++;
      return route.fulfill({ status: 201, json: { ok: true } });
    });
    await page.goto("/#contacto");
    const booking = card(page);
    await fillForm(page);
    await expect(
      booking.getByText("No pudimos agendar la charla. Probá de nuevo en un rato."),
    ).toBeVisible();
    await expect(page.locator('#contacto a[href*="calendar.app.google"]')).toHaveCount(0);
    await booking.getByRole("button", { name: "Agendar reunión" }).click();
    await expect(booking.getByRole("heading", { name: "¡Listo!" })).toHaveCount(0);
    expect(calls).toBe(0);
  });

  test("asks to take the links out of the name and the idea", async ({ page }) => {
    await mockAvailability(page);
    await mockTurnstile(page);
    await page.goto("/#contacto");
    const booking = card(page);
    await fillForm(page);
    await booking.getByLabel("Nombre y apellido").fill("Ana www.spam.com");
    await booking.getByLabel("¿Qué tenés en mente?").fill("Mirá https://spam.com");
    await booking.getByRole("button", { name: "Agendar reunión" }).click();
    await expect(booking.getByText("Escribí solo tu nombre, sin links.")).toBeVisible();
    await expect(
      booking.getByText("Sacá los links del mensaje. Nos los pasás en la charla."),
    ).toBeVisible();
  });

  test("day buttons are at least 44 × 44 px", async ({ page }) => {
    await mockAvailability(page);
    await page.goto("/#contacto");
    const day = await firstFreeDay(page);
    const box = await day.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflows).toBe(false);
  });

  test("asks for another time when the slot was just taken", async ({ page }) => {
    await mockAvailability(page);
    await mockTurnstile(page);
    await page.route("**/api/booking", (route) =>
      route.fulfill({ status: 409, json: { error: "taken" } }),
    );
    await page.goto("/#contacto");
    const booking = card(page);
    await fillForm(page);
    await booking.getByRole("button", { name: "Agendar reunión" }).click();
    await expect(booking.getByText("Ese horario se acaba de ocupar. Elegí otro.")).toBeVisible();
    await expect(booking.getByRole("heading", { level: 3 })).toHaveText(/^Horarios del /);
  });

  test("the page background is lime at Contact", async ({ page }) => {
    await mockAvailability(page);
    await page.goto("/");
    await page.locator("#contacto h2").scrollIntoViewIfNeeded();
    await expect(page.locator("html")).toHaveAttribute("data-page-tone", "lime");
  });

  test("with reduced motion nothing moves", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockAvailability(page);
    await page.goto("/#contacto");
    const section = page.locator("#contacto");
    const animation = await section
      .locator("p", { hasText: "30 minutos por videollamada" })
      .evaluate((element) => getComputedStyle(element, "::before").animationName);
    expect(animation).toBe("none");
    const row = section.locator("li").first();
    await row.hover();
    await expect(row).toHaveCSS("transform", "none");
  });

  test("has no horizontal scroll", async ({ page }) => {
    await mockAvailability(page);
    await page.goto("/#contacto");
    await expect(card(page).locator("[aria-busy]")).toHaveCount(0);
    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflows).toBe(false);
  });

  test("has no serious accessibility issues", async ({ page }) => {
    await mockAvailability(page);
    await page.goto("/");
    await page.locator("#contacto h2").scrollIntoViewIfNeeded();
    await expect(page.locator("html")).toHaveAttribute("data-page-tone", "lime");
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(168, 217, 28)");
    await expect(card(page).locator("[aria-busy]")).toHaveCount(0);
    const result = await new AxeBuilder({ page }).include("#contacto").analyze();
    const serious = result.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(serious).toEqual([]);
  });
});
