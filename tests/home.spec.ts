import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const expectedOrder = [
  "inicio",
  "conocenos",
  "servicios",
  "proceso",
  "experiencia",
  "opiniones",
  "preguntas",
  "contacto",
];

const aboutSentence =
  "Del otro lado hay personas, no una plantilla. Te escuchamos sin apuro, te explicamos todo en simple y armamos tu web con vos, con fechas claras desde el principio.";

/** Scrolls the page without animation and waits for the scroll to settle. */
async function scrollTo(page: Page, y: number) {
  await page.evaluate((target) => window.scrollTo({ top: target, behavior: "instant" }), y);
  await page.waitForFunction((target) => Math.round(window.scrollY) === target, y);
}

/** Scrolls until the About sentence is fully in place (its top at 37% of the screen). */
async function scrollToSentenceEnd(page: Page) {
  const y = await page
    .locator("#conocenos p")
    .evaluate(
      (element) =>
        element.getBoundingClientRect().top + window.scrollY - Math.round(window.innerHeight * 0.3),
    );
  await scrollTo(page, Math.round(y));
}

const violet = "rgb(75, 46, 131)";
const sand = "rgb(248, 239, 221)";
const lavender = "rgb(205, 191, 234)";

const processSteps = [
  ["Charlamos", "Nos contás qué hacés y qué necesitás. Sin compromiso."],
  ["Te presupuestamos", "Te pasamos por escrito qué incluye, cuánto cuesta y cuándo está."],
  ["Diseñamos", "Te mostramos cómo se va a ver y la ajustamos con vos."],
  ["La armamos", "Cuando te gusta el diseño, la hacemos realidad."],
  ["Publicamos", "La subimos a internet con tu dominio, por ejemplo tumarca.com.ar."],
  ["Te acompañamos", "Seguimos a mano para cambios y dudas."],
] as const;

/** The Process step buttons, in order. */
function processButtons(page: Page) {
  return page.locator("#proceso ol").getByRole("button");
}

/** Checks that only the step at `open` is expanded and shows its text. */
async function expectOnlyOpen(page: Page, open: number) {
  const buttons = processButtons(page);
  for (const [i, [, text]] of processSteps.entries()) {
    await expect(buttons.nth(i)).toHaveAttribute("aria-expanded", String(i === open));
    const panel = page.locator("#proceso ol").getByText(text);
    if (i === open) await expect(panel).toBeVisible();
    else await expect(panel).toBeHidden();
  }
}

const faqItems = [
  [
    "¿Cuánto tarda en estar lista mi web?",
    "Depende de lo que necesites. En el presupuesto te pasamos las fechas de cada etapa, y empiezan a correr cuando tenemos tus textos y fotos.",
  ],
  [
    "¿Cuánto cuesta?",
    "Cada web se presupuesta según lo que necesites. En la primera charla, que es sin cargo, te damos un valor de referencia.",
  ],
  [
    "¿El dominio y la web quedan a mi nombre?",
    "Sí, siempre. El dominio y todos los archivos son tuyos. Si querés, nos encargamos nosotros de los trámites.",
  ],
  [
    "¿Puedo pedir cambios?",
    "Sí. Mientras la armamos, la ajustamos con vos. Después, si querés, sumás el plan mensual para cambios y actualizaciones.",
  ],
  [
    "¿Qué pasa si todavía no tengo web?",
    "Arrancamos de cero con vos. Ordenamos juntos lo que necesitás y armamos la web desde el principio.",
  ],
  [
    "¿Qué necesitan de mí?",
    "Que nos cuentes qué necesitás y nos pases tu logo, fotos y textos. Si te falta algo, te ayudamos a armarlo.",
  ],
  [
    "¿Trabajan con gente de todo el país?",
    "Sí. Hacemos todo por videollamada, así que no importa dónde estés.",
  ],
] as const;

/** The FAQ question buttons, in order. */
function faqButtons(page: Page) {
  return page.locator("#preguntas h3").getByRole("button");
}

/** Checks that only the question at `open` (or none, with null) shows its answer. */
async function expectFaqOpen(page: Page, open: number | null) {
  const buttons = faqButtons(page);
  for (const [i, [, answer]] of faqItems.entries()) {
    await expect(buttons.nth(i)).toHaveAttribute("aria-expanded", String(i === open));
    const panel = page.locator("#preguntas").getByText(answer);
    if (i === open) await expect(panel).toBeVisible();
    else await expect(panel).toBeHidden();
  }
}

/** Scrolls until the top of a section sits at 30% of the screen (it then crosses the middle). */
async function scrollToSection(page: Page, id: string) {
  const y = await page
    .locator(`#${id}`)
    .evaluate(
      (element) =>
        element.getBoundingClientRect().top + window.scrollY - Math.round(window.innerHeight * 0.3),
    );
  await scrollTo(page, Math.round(y));
}

test.describe("home without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("each section keeps its own background", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveAttribute("data-page-tone");
    await expect(page.locator("#inicio")).toHaveCSS("background-color", "rgb(252, 248, 240)");
    await expect(page.locator("#conocenos")).toHaveCSS("background-color", violet);
    await expect(page.locator("#servicios")).toHaveCSS("background-color", "rgb(46, 27, 85)");
    await expect(page.locator("#proceso")).toHaveCSS("background-color", sand);
  });

  test("Reviews has its heading and the three cards, with hidden copies", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#opiniones");
    await expect(section).toHaveCSS("background-color", lavender);
    await expect(
      section.getByRole("heading", { level: 2, name: "Lo que dicen de cada proyecto." }),
    ).toBeVisible();
    const cards = section.locator("figure");
    await expect(cards).toHaveCount(6);
    await expect(section.locator("figure:not([aria-hidden])")).toHaveCount(3);
    for (const copy of await section.locator("figure[aria-hidden='true']").all()) {
      await expect(copy).toHaveAttribute("inert", "");
    }
  });

  test("every Process step shows its text and the phone shows the first screen", async ({
    page,
  }) => {
    await page.goto("/");
    const list = page.locator("#proceso ol");
    for (const [title, text] of processSteps) {
      await expect(list.getByRole("button", { name: title })).toHaveAttribute(
        "aria-expanded",
        "true",
      );
      await expect(list.getByText(text)).toBeVisible();
    }
    await expect(page.locator("#proceso [data-step]")).toHaveAttribute("data-step", "0");
  });

  test("every FAQ answer is visible", async ({ page }) => {
    await page.goto("/");
    for (const [question, answer] of faqItems) {
      await expect(
        page.locator("#preguntas").getByRole("button", { name: question }),
      ).toHaveAttribute("aria-expanded", "true");
      await expect(page.locator("#preguntas").getByText(answer)).toBeVisible();
    }
  });
});

test.describe("home", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("has a single main heading", async ({ page }) => {
    await expect(page.locator("h1")).toHaveCount(1);
  });

  test("the main heading has the full text", async ({ page }) => {
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(
      page.getByRole("heading", { level: 1, name: "Hacemos la web de tu negocio" }),
    ).toBeVisible();
  });

  test("the Hero has the intro and the two buttons", async ({ page }) => {
    const section = page.locator("#inicio");
    await expect(
      section.getByText("Hacemos tu web a medida, para que más gente te encuentre y te escriba."),
    ).toBeVisible();
    await expect(section.getByRole("link", { name: "Contanos qué necesitás" })).toHaveAttribute(
      "href",
      "#contacto",
    );
    await expect(section.getByRole("link", { name: "Ver servicios" })).toHaveAttribute(
      "href",
      "#servicios",
    );
    await expect(section.getByRole("link")).toHaveCount(2);
  });

  for (const width of [390, 1440, 1920]) {
    test(`at ${width} px the heading fits and sits above the fan`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      const measures = await page.evaluate(() => {
        const heading = document.querySelector("h1");
        const fan = document.querySelector("#inicio ul")?.parentElement;
        if (!heading || !fan) return null;
        // Measures the visible text (not the screen-reader copy) and the space reserved for
        // the longest phrase of the rotating word.
        const edges: number[] = [];
        const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (node.parentElement?.closest(".sr-only")) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          edges.push(range.getBoundingClientRect().right);
        }
        heading.querySelectorAll("[data-phrase]").forEach((reserve) => {
          edges.push(reserve.getBoundingClientRect().right);
        });
        return {
          textEnd: Math.max(...edges),
          viewportWidth: document.documentElement.clientWidth,
          headingBottom: heading.getBoundingClientRect().bottom,
          fanTop: fan.getBoundingClientRect().top,
        };
      });
      if (!measures) throw new Error("The Hero heading or fan is missing");
      expect(measures.textEnd).toBeLessThanOrEqual(measures.viewportWidth);
      expect(measures.headingBottom).toBeLessThanOrEqual(measures.fanTop);
    });
  }

  test("the fan shows seven cards with their detail line", async ({ page }) => {
    const list = page.getByRole("list", { name: "Modalidad de trabajo" });
    await expect(list.getByRole("listitem")).toHaveCount(7);
    await expect(list.getByRole("listitem").first()).toHaveText(
      /100% online\s*Todo el proceso es a distancia\./,
    );
  });

  test("the fan opens when it comes into view and folds when it leaves", async ({ page }) => {
    const list = page.getByRole("list", { name: "Modalidad de trabajo" });
    const fan = list.locator("..");
    const open = () => fan.evaluate((element) => element.hasAttribute("data-open"));
    await expect.poll(() => fan.getAttribute("data-motion")).toBe("on");
    await expect.poll(open).toBe(false);
    await list.scrollIntoViewIfNeeded();
    await expect.poll(open).toBe(true);
    await expect
      .poll(() =>
        list
          .getByRole("listitem")
          .first()
          .evaluate((li) => getComputedStyle(li).opacity),
      )
      .toBe("1");
    await scrollTo(page, 0);
    await expect.poll(open).toBe(false);
  });

  test("with reduced motion the fan is open from the start and still", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const list = page.getByRole("list", { name: "Modalidad de trabajo" });
    const cards = list.getByRole("listitem");
    await expect(cards).toHaveCount(7);
    expect(await list.locator("..").getAttribute("data-motion")).toBeNull();
    const styles = await cards.evaluateAll((items) =>
      items.map((li) => {
        const style = getComputedStyle(li);
        return {
          opacity: style.opacity,
          animation: style.animationName,
          transform: style.transform,
        };
      }),
    );
    expect(styles.every((style) => style.opacity === "1" && style.animation === "none")).toBe(true);
    // Open: the outer cards are turned.
    expect(styles[0]?.transform).not.toBe(styles[3]?.transform);
  });

  test("without JavaScript the fan is open", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    const cards = page.getByRole("list", { name: "Modalidad de trabajo" }).getByRole("listitem");
    await expect(cards).toHaveCount(7);
    const opacities = await cards.evaluateAll((items) =>
      items.map((li) => getComputedStyle(li).opacity),
    );
    expect(opacities.every((opacity) => opacity === "1")).toBe(true);
    await context.close();
  });

  test("at 390 px the cards stay inside the screen", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const list = page.getByRole("list", { name: "Modalidad de trabajo" });
    await expect(list.getByRole("listitem")).toHaveCount(7);
    const outside = await list.evaluate((ul) =>
      [...ul.querySelectorAll("li")]
        .filter((li) => {
          const box = li.getBoundingClientRect();
          return box.left < 0 || box.right > document.documentElement.clientWidth;
        })
        .map((li) => li.textContent),
    );
    expect(outside).toEqual([]);
    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflows).toBe(false);
  });

  test("with reduced motion the heading word does not change", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const word = page.locator("h1 [aria-hidden='true']").last();
    await expect(word).toHaveText("tu negocio.");
    await page.waitForTimeout(2500);
    await expect(word).toHaveText("tu negocio.");
  });

  test("with reduced motion the heading cursor stays still", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const caret = page.locator("h1 [aria-hidden='true'] [class*='caret']");
    await expect(caret).toBeVisible();
    await expect(caret).toHaveCSS("animation-name", "none");
  });

  test("the heading starts in Barlow 900 and the typed word is in Hilo", async ({ page }) => {
    const fonts = await page.locator("h1").evaluate((heading) => {
      const word = heading.querySelector("[aria-hidden='true']");
      return {
        title: [getComputedStyle(heading).fontFamily, getComputedStyle(heading).fontWeight],
        word: word ? getComputedStyle(word).fontFamily : "",
      };
    });
    expect(fonts.title[0]).toMatch(/barlow/i);
    expect(fonts.title[1]).toBe("900");
    expect(fonts.word).toMatch(/hilo/i);
  });

  test("the mascot is a still image, not focusable and without animation", async ({ page }) => {
    const mascot = page.getByRole("img", { name: /nuestro erizo de peluche/ });
    await expect(mascot).toBeVisible();
    await expect(page.getByRole("button", { name: /nuestro erizo de peluche/ })).toHaveCount(0);
    const still = await mascot.evaluate((img) => {
      const chain = [img, img.parentElement].filter((el): el is HTMLElement => el !== null);
      return {
        focusable: img.tabIndex >= 0 || img.closest("button, a, [tabindex]") !== null,
        animations: chain.map((el) => getComputedStyle(el).animationName),
      };
    });
    expect(still.focusable).toBe(false);
    expect(still.animations.every((name) => name === "none")).toBe(true);
  });

  test("About has its heading and the full sentence in the server HTML", async ({
    page,
    request,
  }) => {
    const section = page.locator("#conocenos");
    await expect(section.getByRole("heading", { level: 2, name: "Conocenos" })).toHaveCount(1);
    await expect(page.getByRole("region", { name: "Conocenos" })).toHaveCount(1);
    const html = await (await request.get("/")).text();
    const text = html
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .replace(/&quot;/g, '"');
    expect(text).toContain(aboutSentence);
  });

  test("with reduced motion all the About words are visible", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const words = page.locator("#conocenos p span");
    await expect(words.first()).toBeAttached();
    for (const word of await words.all()) {
      await expect(word).toHaveCSS("opacity", "1");
      await expect(word).toHaveCSS("transform", "none");
    }
  });

  test("the About words fall into place when scrolling to the section", async ({ page }) => {
    const text = page.locator("#conocenos p");
    await expect(text).toHaveAttribute("data-fall", "");
    await expect(text).toHaveText(aboutSentence);
    await scrollToSentenceEnd(page);
    for (const word of await text.locator("span").all()) {
      await expect(word).toHaveCSS("opacity", "1");
    }
  });

  test("Services shows its heading and three cards that link to Contact", async ({ page }) => {
    const section = page.locator("#servicios");
    await expect(
      section.getByRole("heading", { level: 2, name: "Qué podemos hacer por tu marca." }),
    ).toBeVisible();
    await expect(section.locator("h2")).toHaveCount(1);
    const cards = section.locator("article");
    await expect(cards).toHaveCount(3);
    for (const card of await cards.all()) {
      await expect(card.getByRole("heading", { level: 3 })).toBeVisible();
    }
    // On mobile each card's button is inside the list that opens under it.
    if ((page.viewportSize()?.width ?? 0) < 901) {
      for (const button of await section.getByRole("button", { name: "Ver qué incluye" }).all())
        await button.click();
    }
    // Only one of each card's two buttons (front and back) is reachable at a time.
    const links = section.getByRole("link");
    await expect(links).toHaveCount(3);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute("href", "#contacto");
    }
  });

  test("the Services buttons are reachable with the keyboard", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 901, "On mobile the buttons are in the lists");
    const section = page.locator("#servicios");
    const names = ["Quiero mi web", "Quiero renovarla", "Quiero que la cuiden"];
    const first = section.getByRole("link", { name: names[0] });
    await first.focus();
    await expect(first).toBeFocused();
    // Each card starts with its "Ver qué incluye" button, then its link.
    for (const [i, name] of names.slice(1).entries()) {
      await page.keyboard.press("Tab");
      await expect(
        section.getByRole("button", { name: "Ver qué incluye" }).nth(i + 1),
      ).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(section.getByRole("link", { name })).toBeFocused();
    }
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#contacto$/);
  });

  test("with reduced motion Services is fully visible", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const section = page.locator("#servicios");
    await section.scrollIntoViewIfNeeded();
    await expect(section.locator("[data-reveal]")).toHaveCount(0);
    for (const element of await section.locator("h2, h2 + p, article").all()) {
      await expect(element).toBeVisible();
      await expect(element).toHaveCSS("opacity", "1");
    }
  });

  test("the Services cards keep the sketch copy", async ({ page }) => {
    const section = page.locator("#servicios");
    await expect(section.locator("h2 + p")).toHaveText(
      "Elegí por dónde empezar. En la primera charla vemos juntos qué te conviene.",
    );
    await expect(section.locator("article h3")).toHaveText([
      "Tu web desde cero",
      "Renovamos la que ya tenés",
      "La cuidamos con vos",
    ]);
    await expect(section.locator("article h3 + p")).toHaveText([
      "Para mostrar lo que hacés, contar tus servicios o vender online. Una sola página o un sitio completo, con tienda si la necesitás.",
      "Si tu web quedó vieja o se ve mal en el celular, la ponemos al día sin perder lo que ya tenés.",
      "Actualizaciones, nuevos productos y respaldos. Nos ocupamos todos los meses para que no tengas que pensar en eso.",
    ]);
  });

  test("the Services heading fits on one line on desktop", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 901, "On mobile the heading wraps");
    const heading = page.locator("#servicios h2");
    const { height, fontSize, overflows } = await heading.evaluate((element) => ({
      height: element.getBoundingClientRect().height,
      fontSize: parseFloat(getComputedStyle(element).fontSize),
      overflows: element.scrollWidth > element.clientWidth,
    }));
    expect(height).toBeLessThan(fontSize * 1.5);
    expect(overflows).toBe(false);
  });

  test("the Services card titles break like the sketch on desktop", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 1440, "Checked at 1440 px");
    const lines = await page
      .locator("#servicios article h3")
      .evaluateAll((titles) =>
        titles.map((title) =>
          Math.round(
            title.getBoundingClientRect().height / parseFloat(getComputedStyle(title).lineHeight),
          ),
        ),
      );
    expect(lines).toEqual([1, 2, 1]);
    // As in the sketch: "Renovamos la que ya / tenés" (not balanced).
    const tops = await page
      .locator("#servicios article h3")
      .nth(1)
      .evaluate((title) => {
        const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
        const result: Record<string, number> = {};
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          for (const match of (node.textContent ?? "").matchAll(/\S+/g)) {
            const range = document.createRange();
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            result[match[0]] = Math.round(range.getBoundingClientRect().top);
          }
        }
        return result;
      });
    expect(tops["ya"]).toBe(tops["Renovamos"]);
    expect(tops["tenés"]).toBeGreaterThan(tops["ya"] ?? Number.POSITIVE_INFINITY);
  });

  test("a Services card turns around to show what it includes", async ({ page }) => {
    const section = page.locator("#servicios");
    const card = section.locator("article").nth(1);
    const open = card.getByRole("button", { name: "Ver qué incluye" });
    const list = card.getByRole("listitem");
    await card.scrollIntoViewIfNeeded();
    await expect(open).toHaveAttribute("aria-expanded", "false");
    await expect(list).toHaveCount(0);
    await open.focus();
    await page.keyboard.press("Enter");
    await expect(open).toHaveAttribute("aria-expanded", "true");
    await expect(list).toHaveText([
      "Nuevo diseño, respetando tu marca",
      "Pasamos tus textos y fotos sin perder nada",
      "La adaptamos al celular",
      "Más rápida al cargar",
      "Ordenamos todo para que te escriban",
      "Mantenés tu dominio",
    ]);
    // The front's link hides once the card is edgewise: look for it on the back.
    const backId = await open.getAttribute("aria-controls");
    await expect(
      card.locator(`[id="${backId}"]`).getByRole("link", { name: "Quiero renovarla" }),
    ).toBeVisible();
    if ((page.viewportSize()?.width ?? 0) >= 901) {
      // On desktop the focus goes to the back, and its keyboard-only button turns it back.
      const back = card.getByRole("button", { name: "Volver al frente" });
      await expect(back).toBeFocused();
      await expect(back).toBeVisible();
      await page.keyboard.press("Enter");
      await expect(open).toBeFocused();
    } else {
      await page.keyboard.press("Enter");
    }
    await expect(open).toHaveAttribute("aria-expanded", "false");
    await expect(list).toHaveCount(0);
  });

  test("with reduced motion the Services cards do not move on hover", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const card = page.locator("#servicios article").first();
    await card.scrollIntoViewIfNeeded();
    await card.hover();
    await expect(card).toHaveCSS("transform", "none");
    await expect(card.locator("img")).toHaveCSS("transform", "none");
  });

  test("the Services plates do not cause horizontal scroll", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const section = page.locator("#servicios");
    await section.scrollIntoViewIfNeeded();
    // Right edge of each rotated plate (the card's ::before), from its computed transform.
    const rights = await section.locator("article").evaluateAll((cards) =>
      cards.map((card) => {
        const box = card.getBoundingClientRect();
        const matrix = new DOMMatrix(getComputedStyle(card, "::before").transform);
        const [cx, cy] = [box.width / 2, box.height / 2];
        const corners = [
          [-cx, -cy],
          [cx, -cy],
          [-cx, cy],
          [cx, cy],
        ].map(([x, y]) => matrix.transformPoint(new DOMPoint(x, y)).x);
        return box.left + cx + Math.max(...corners);
      }),
    );
    const width = await page.evaluate(() => document.documentElement.clientWidth);
    for (const right of rights) expect(right).toBeLessThanOrEqual(width);
    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflows).toBe(false);
  });

  test("Process has its heading and the six steps in the server HTML", async ({
    page,
    request,
  }) => {
    const section = page.locator("#proceso");
    await expect(
      section.getByRole("heading", { level: 2, name: "Así arranca tu proyecto." }),
    ).toBeVisible();
    await expect(page.getByRole("region", { name: "Así arranca tu proyecto" })).toHaveCount(1);
    await expect(section.locator("ol > li")).toHaveCount(6);
    await expect(section.getByRole("heading", { level: 3 })).toHaveCount(6);
    const html = await (await request.get("/")).text();
    const text = html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
    for (const [title, description] of processSteps) {
      expect(text).toContain(title);
      expect(text).toContain(description);
    }
  });

  test("Process opens the first step and only one at a time", async ({ page }) => {
    await expectOnlyOpen(page, 0);
    const buttons = processButtons(page);
    for (let i = 0; i < processSteps.length; i++) {
      const button = buttons.nth(i);
      const panelId = await button.getAttribute("aria-controls");
      expect(panelId).toBeTruthy();
      await expect(page.locator(`[id="${panelId}"]`)).toHaveCount(1);
      // The heading wraps the button (not the other way around).
      expect(await button.evaluate((b) => b.parentElement?.tagName)).toBe("H3");
    }
  });

  test("a Process step opens on hover, focus and click", async ({ page }) => {
    const buttons = processButtons(page);
    const phone = page.locator("#proceso [data-step]");
    await buttons.nth(2).scrollIntoViewIfNeeded();
    await buttons.nth(2).hover();
    await expectOnlyOpen(page, 2);
    await expect(phone).toHaveAttribute("data-step", "2");
    // Moves the mouse away: the steps change height and another one could end up under it.
    await page.mouse.move(0, 0);
    await buttons.nth(4).focus();
    await expectOnlyOpen(page, 4);
    await expect(phone).toHaveAttribute("data-step", "4");
    await buttons.nth(1).click();
    await expectOnlyOpen(page, 1);
    await expect(phone).toHaveAttribute("data-step", "1");
    // Clicking the open step keeps it open: there is always one open.
    await buttons.nth(1).click();
    await expectOnlyOpen(page, 1);
  });

  test("the Process steps are reachable with the keyboard and show the focus", async ({ page }) => {
    const buttons = processButtons(page);
    await buttons.first().focus();
    for (let i = 0; i < processSteps.length; i++) {
      if (i > 0) await page.keyboard.press("Tab");
      const button = buttons.nth(i);
      await expect(button).toBeFocused();
      await expect(button).toHaveAttribute("aria-expanded", "true");
      await expect(button).not.toHaveCSS("outline-style", "none");
      const box = await button.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
  });

  test("the Process phone is hidden from screen readers", async ({ page }) => {
    const phone = page.locator("#proceso [data-step]");
    await expect(phone).toHaveAttribute("aria-hidden", "true");
    for (const image of await phone.locator("img").all()) {
      await expect(image).toHaveAttribute("alt", "");
      await expect(image).toHaveAttribute("loading", "lazy");
    }
  });

  test("the call shows a red recording dot that is still with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const dot = page.locator("#proceso [class*='recording']");
    await expect(dot).toHaveCount(1);
    await expect(dot).toHaveCSS("background-color", "rgb(229, 72, 77)");
    await expect(dot).toHaveCSS("animation-name", "none");
  });

  test("with reduced motion Process has no transitions or animations", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const section = page.locator("#proceso");
    await section.scrollIntoViewIfNeeded();
    await processButtons(page).nth(3).click();
    await expectOnlyOpen(page, 3);
    const moving = await section.evaluate(
      (root) =>
        [...root.querySelectorAll("ol *, [data-step] *")]
          .map((element) => getComputedStyle(element))
          .filter(
            (style) =>
              style.transitionDuration.split(",").some((d) => parseFloat(d) > 0) ||
              style.animationName !== "none",
          ).length,
    );
    expect(moving).toBe(0);
  });

  test("Process has no horizontal scroll at 390 px", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await scrollToSection(page, "proceso");
    await processButtons(page).nth(5).click();
    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflows).toBe(false);
  });

  test("the page background fades to sand at Process", async ({ page }) => {
    await scrollToSection(page, "proceso");
    await expect(page.locator("html")).toHaveAttribute("data-page-tone", "sand");
    await expect(page.locator("body")).toHaveCSS("background-color", sand);
  });

  test("Process has no serious accessibility issues", async ({ page }) => {
    await scrollToSection(page, "proceso");
    await expect(page.locator("body")).toHaveCSS("background-color", sand);
    const result = await new AxeBuilder({ page }).include("#proceso").analyze();
    const serious = result.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(serious).toEqual([]);
  });

  test("Reviews shows three cards to screen readers, with placeholders and no invented names", async ({
    page,
  }) => {
    const section = page.locator("#opiniones");
    const visible = section.locator("figure:not([aria-hidden])");
    await expect(visible).toHaveCount(3);
    await expect(visible.getByText("[comentario real]")).toHaveCount(3);
    await expect(visible.nth(0)).toContainText("Sol");
    await expect(visible.nth(0)).toContainText("Un centro de salud");
    for (const i of [1, 2]) {
      await expect(visible.nth(i)).toContainText("[nombre]");
      await expect(visible.nth(i)).toContainText("[rubro]");
    }
    const snapshot = await section.ariaSnapshot();
    expect(snapshot.match(/comentario real/g)).toHaveLength(3);
  });

  test("the Reviews copies are not focusable", async ({ page }) => {
    const copies = page.locator("#opiniones figure[aria-hidden='true']");
    await expect(copies).toHaveCount(3);
    const focusable = await copies.evaluateAll(
      (nodes) =>
        nodes.filter(
          (node) =>
            (node as HTMLElement).inert !== true || node.querySelector("a, button, [tabindex]"),
        ).length,
    );
    expect(focusable).toBe(0);
  });

  test("the Reviews strip moves and stops on hover", async ({ page }) => {
    await scrollToSection(page, "opiniones");
    const track = page.locator("#opiniones figure").first().locator("..");
    await expect(track).toHaveCSS("animation-play-state", "running");
    const offset = () =>
      track.evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).m41);
    const start = await offset();
    await expect.poll(offset).toBeLessThan(start);
    const box = await page.locator("#opiniones > div").last().boundingBox();
    if (!box) throw new Error("Reviews strip not found");
    await page.mouse.move(box.x + 200, box.y + box.height / 2);
    await expect(track).toHaveCSS("animation-play-state", "paused");
    const still = await offset();
    await page.waitForTimeout(400);
    expect(await offset()).toBe(still);
  });

  test("the Reviews strip pauses off screen", async ({ page }) => {
    const track = page.locator("#opiniones figure").first().locator("..");
    await expect(track).toHaveCSS("animation-play-state", "paused");
  });

  test("with reduced motion the Reviews strip stays still and starts at the left", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await scrollToSection(page, "opiniones");
    const track = page.locator("#opiniones figure").first().locator("..");
    await expect(track).toHaveCSS("animation-name", "none");
    const left = await page
      .locator("#opiniones figure")
      .first()
      .evaluate((el) => el.getBoundingClientRect().left);
    expect(left).toBe(0);
  });

  // Runs at 1440 px (desktop) and 390 px (mobile), the two projects.
  test("Reviews has no horizontal scroll", async ({ page }) => {
    await scrollToSection(page, "opiniones");
    await page.waitForTimeout(300);
    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflows).toBe(false);
  });

  test("the page background fades to lavender at Reviews", async ({ page }) => {
    await scrollToSection(page, "opiniones");
    await expect(page.locator("html")).toHaveAttribute("data-page-tone", "lavender");
    await expect(page.locator("body")).toHaveCSS("background-color", lavender);
  });

  test("Reviews has no serious accessibility issues", async ({ page }) => {
    await scrollToSection(page, "opiniones");
    await expect(page.locator("body")).toHaveCSS("background-color", lavender);
    const result = await new AxeBuilder({ page }).include("#opiniones").analyze();
    const serious = result.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(serious).toEqual([]);
  });

  test("FAQ has its heading and every question and answer in the server HTML", async ({
    page,
    request,
  }) => {
    const section = page.locator("#preguntas");
    await expect(
      section.getByRole("heading", { level: 2, name: "Las dudas más frecuentes." }),
    ).toBeVisible();
    await expect(page.getByRole("region", { name: "Preguntas frecuentes" })).toHaveCount(1);
    await expect(section.getByRole("heading", { level: 3 })).toHaveCount(faqItems.length);
    const html = await (await request.get("/")).text();
    const text = html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
    for (const [question, answer] of faqItems) {
      expect(text).toContain(question);
      expect(text).toContain(answer);
    }
  });

  test("FAQ starts closed, opens one at a time and closes on a second click", async ({ page }) => {
    await expectFaqOpen(page, null);
    const buttons = faqButtons(page);
    for (let i = 0; i < faqItems.length; i++) {
      const panelId = await buttons.nth(i).getAttribute("aria-controls");
      expect(panelId).toBeTruthy();
      await expect(page.locator(`[id="${panelId}"]`)).toHaveCount(1);
    }
    await buttons.nth(1).hover();
    await expectFaqOpen(page, null);
    await buttons.nth(1).click();
    await expectFaqOpen(page, 1);
    await buttons.nth(4).click();
    await expectFaqOpen(page, 4);
    await buttons.nth(4).click();
    await expectFaqOpen(page, null);
  });

  test("FAQ works with the keyboard and focus alone opens nothing", async ({ page }) => {
    const buttons = faqButtons(page);
    await buttons.nth(2).focus();
    await expectFaqOpen(page, null);
    await page.keyboard.press("Enter");
    await expectFaqOpen(page, 2);
    await page.keyboard.press("Tab");
    await expect(buttons.nth(3)).toBeFocused();
    await page.keyboard.press("Space");
    await expectFaqOpen(page, 3);
    await page.keyboard.press("Space");
    await expectFaqOpen(page, null);
  });

  test("with reduced motion FAQ has no transitions or animations", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const section = page.locator("#preguntas");
    await section.scrollIntoViewIfNeeded();
    await faqButtons(page).nth(0).click();
    await expectFaqOpen(page, 0);
    const moving = await section.evaluate(
      (root) =>
        [...root.querySelectorAll("h3, h3 *, h3 + div, h3 + div *")]
          .map((element) => getComputedStyle(element))
          .filter(
            (style) =>
              style.transitionDuration.split(",").some((d) => parseFloat(d) > 0) ||
              style.animationName !== "none",
          ).length,
    );
    expect(moving).toBe(0);
  });

  for (const width of [390, 1440]) {
    test(`FAQ has no horizontal scroll at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await scrollToSection(page, "preguntas");
      await faqButtons(page).nth(0).click();
      const overflows = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflows).toBe(false);
    });
  }

  test("the page background is cream at FAQ", async ({ page }) => {
    await scrollToSection(page, "preguntas");
    await expect(page.locator("html")).toHaveAttribute("data-page-tone", "cream");
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(252, 248, 240)");
  });

  test("FAQ has no serious accessibility issues", async ({ page }) => {
    await scrollToSection(page, "preguntas");
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(252, 248, 240)");
    await faqButtons(page).nth(1).click();
    await expectFaqOpen(page, 1);
    const result = await new AxeBuilder({ page }).include("#preguntas").analyze();
    const serious = result.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(serious).toEqual([]);
  });

  test("shows the eight sections in order", async ({ page }) => {
    const ids = await page.locator("main > section").evaluateAll((nodes) => nodes.map((n) => n.id));
    expect(ids).toEqual(expectedOrder);
  });

  test("the header links point to sections that exist", async ({ page }) => {
    const targets = await page
      .locator("header a")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    expect(targets.length).toBeGreaterThan(0);
    for (const target of targets) {
      expect(target).toMatch(/^#/);
      await expect(page.locator(`main ${target}`)).toHaveCount(1);
    }
  });

  test("the header button works with the keyboard", async ({ page }) => {
    const button = page.getByRole("banner").getByRole("link", { name: "Agendá una charla" });
    await expect(button).toBeVisible();
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#contacto$/);
  });

  test("the header hides when scrolling down and returns when scrolling up", async ({ page }) => {
    const header = page.getByRole("banner");
    const bottomEdge = async () => {
      const box = await header.boundingBox();
      return box ? box.y + box.height : Number.POSITIVE_INFINITY;
    };
    await scrollTo(page, 400);
    await scrollTo(page, 900);
    await expect.poll(bottomEdge).toBeLessThanOrEqual(0);
    await scrollTo(page, 600);
    await expect.poll(bottomEdge).toBeGreaterThan(0);
  });

  test("with reduced motion the header does not hide", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const header = page.getByRole("banner");
    await scrollTo(page, 400);
    await scrollTo(page, 900);
    await expect(header).toBeInViewport();
    const box = await header.boundingBox();
    expect(box?.y ?? -1).toBeGreaterThanOrEqual(0);
  });

  test("the About words do not cause horizontal scroll while they fall", async ({ page }) => {
    const text = page.locator("#conocenos p");
    const top = await text.evaluate((e) => e.getBoundingClientRect().top + window.scrollY);
    const height = await page.evaluate(() => window.innerHeight);
    for (const offset of [0.9, 0.7, 0.5, 0.3]) {
      await scrollTo(page, Math.round(top - height * offset));
      await page.waitForTimeout(300);
      const overflows = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflows).toBe(false);
    }
  });

  test("the page background fades to the section in the middle of the screen", async ({ page }) => {
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-page-tone", "cream");
    await scrollToSection(page, "conocenos");
    await expect(html).toHaveAttribute("data-page-tone", "violet");
    await expect(page.locator("#conocenos")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    // Waits for the fade to finish.
    await expect(page.locator("body")).toHaveCSS("background-color", violet);
    await expect(page.locator("body")).toHaveCSS("color", "rgb(255, 255, 255)");
  });

  test("with reduced motion the page background changes at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-page-tone", "cream");
    await scrollToSection(page, "conocenos");
    await expect(page.locator("html")).toHaveAttribute("data-page-tone", "violet");
    const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(background).toBe(violet);
  });

  test("has no horizontal scroll", async ({ page }) => {
    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflows).toBe(false);
  });

  test("has no serious accessibility issues", async ({ page }) => {
    // The About words start invisible and fade while they fall: check once all are in place.
    await scrollToSentenceEnd(page);
    for (const word of await page.locator("#conocenos p span").all()) {
      await expect(word).toHaveCSS("opacity", "1");
    }
    // The page background fades to violet: check once the fade is over.
    await expect(page.locator("body")).toHaveCSS("background-color", violet);
    // Process is far below and only reads right on its own sand tone: its steps are ink and
    // "proyecto." is violet (as in the sketch), so on this violet page they would fail. It is
    // checked once the page has faded to sand, in its own test.
    // Team, below Process, is ink on cream: it is checked on its own cream tone too.
    // FAQ (ink on its cream tone) is checked the same way, and so is Contact (on lime).
    const result = await new AxeBuilder({ page })
      .exclude("#proceso")
      .exclude("#experiencia")
      .exclude("#preguntas")
      .exclude("#contacto")
      .analyze();
    const serious = result.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(serious).toEqual([]);
  });
});

const teamCounters = [
  ["6", "años de experiencia"],
  ["8+", "desarrollos desde cero"],
  ["100%", "a medida"],
] as const;

/** Checks the Team copy that must be in the page (and visible) as it comes from the server. */
async function expectTeamContent(page: Page) {
  const section = page.locator("#experiencia");
  await expect(section.getByRole("heading", { level: 2 })).toHaveText(
    "Un equipo detrás de cada web.",
  );
  await expect(section.getByRole("heading", { level: 3 })).toHaveText([
    "Programación",
    "Diseño y estrategia",
  ]);
  await expect(section.locator("[data-counter] .sr-only")).toHaveText(
    teamCounters.map(([value]) => value),
  );
  for (const [, label] of teamCounters) await expect(section.getByText(label)).toBeVisible();
}

test.describe("Team without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("Team shows all its content, still, with the final numbers", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#experiencia")).toHaveCSS("background-color", "rgb(252, 248, 240)");
    await expectTeamContent(page);
    const section = page.locator("#experiencia");
    for (const element of await section.locator("h2, h3, p, li").all()) {
      await expect(element).toHaveCSS("opacity", "1");
    }
    // The visible digits rest on their final value (the strip moved to that digit).
    const shown = await section.locator("[data-counter]").evaluateAll((numbers) =>
      numbers.map((number) =>
        [...number.querySelectorAll<HTMLElement>("[aria-hidden] > span")]
          .map((digit) => {
            const box = digit.getBoundingClientRect();
            const row = [...digit.querySelectorAll("span span")].find((n) => {
              const r = n.getBoundingClientRect();
              return Math.abs(r.top - box.top) < 2;
            });
            return row?.textContent ?? digit.textContent;
          })
          .join(""),
      ),
    );
    expect(shown).toEqual(teamCounters.map(([value]) => value));
  });
});

test.describe("Team", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("Team has its copy in the server HTML", async ({ page }) => {
    await expectTeamContent(page);
    // The places the team has worked are not listed (removed in the "wowi-web final" design).
    await expect(page.locator("#experiencia").getByText("Experiencia en")).toHaveCount(0);
  });

  test("the columns show only their felt objects, without line icons", async ({ page }) => {
    const columns = page.locator("#experiencia h3").locator("..");
    await expect(columns).toHaveCount(2);
    await expect(columns.locator("svg")).toHaveCount(0);
    await expect(columns.locator("img")).toHaveCount(2);
  });

  test("screen readers read the final numbers, never zero", async ({ page }) => {
    const section = page.locator("#experiencia");
    await section.scrollIntoViewIfNeeded();
    const numbers = section.locator("[data-counter]");
    for (const [i, [value]] of teamCounters.entries()) {
      await expect(numbers.nth(i).locator(".sr-only")).toHaveText(value);
      await expect(numbers.nth(i).locator("[aria-hidden='true']")).toHaveCount(1);
    }
  });

  test("the Team counters roll up to their final value", async ({ page }) => {
    const numbers = page.locator("#experiencia [data-counter]");
    await expect(numbers.first()).toHaveAttribute("data-counter", "start");
    await numbers.first().scrollIntoViewIfNeeded();
    await expect(numbers.first()).toHaveAttribute("data-counter", "rolling");
  });

  test("with reduced motion nothing moves in Team", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    const section = page.locator("#experiencia");
    await scrollToSection(page, "experiencia");
    await section.locator("h3").first().hover();
    const moving = await section.evaluate(
      (root) =>
        [...root.querySelectorAll("*")]
          .map((element) => getComputedStyle(element))
          .filter(
            (style) =>
              style.animationName !== "none" ||
              style.transitionDuration.split(",").some((d) => parseFloat(d) > 0) ||
              (style.transform !== "none" &&
                !/matrix\(1, 0, 0, 1, 0, -?[\d.]+\)/.test(style.transform)),
          ).length,
    );
    expect(moving).toBe(0);
    for (const element of await section.locator("h2, h3, p, li").all()) {
      await expect(element).toHaveCSS("opacity", "1");
    }
    await expect(section.locator("[data-counter]").first()).not.toHaveAttribute(
      "data-counter",
      "start",
    );
  });

  for (const width of [390, 1440]) {
    test(`Team has no horizontal scroll at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await scrollToSection(page, "experiencia");
      const overflows = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflows).toBe(false);
    });
  }

  test("Team has no serious accessibility issues", async ({ page }) => {
    const section = page.locator("#experiencia");
    await scrollToSection(page, "experiencia");
    await expect(page.locator("html")).toHaveAttribute("data-page-tone", "cream");
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(252, 248, 240)");
    // Scrolls through the section so every part has come in, and waits for it to settle.
    for (const part of await section.locator("[data-reveal]").all()) {
      await part.scrollIntoViewIfNeeded();
      await expect(part).toHaveAttribute("data-reveal", "visible");
    }
    for (const element of await section.locator("h2 span span, h3, p, ul").all()) {
      await expect(element).toHaveCSS("opacity", "1");
    }
    await page.waitForTimeout(1200);
    // Approved exception (s) in diseno.md: "Juntos" is the sketch's green on cream, approved
    // knowing its low contrast. Only that word is left out; no rule is turned off.
    const result = await new AxeBuilder({ page })
      .include("#experiencia")
      .exclude("#experiencia [data-team-together]")
      .analyze();
    const serious = result.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(serious).toEqual([]);
  });
});

test.describe("Footer", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("the footer has the logo, the line, the section links and the year", async ({ page }) => {
    const footer = page.getByRole("contentinfo");
    await footer.scrollIntoViewIfNeeded();
    await expect(footer.getByRole("link", { name: "Wowi, Ir al inicio" })).toHaveAttribute(
      "href",
      "#inicio",
    );
    await expect(footer.getByText("Hacemos páginas web y tiendas online a medida.")).toBeVisible();
    const links = footer.getByRole("navigation", { name: "Secciones" }).getByRole("link");
    await expect(links).toHaveText([
      "Servicios",
      "Experiencia",
      "Preguntas frecuentes",
      "Contacto",
    ]);
    const targets = await links.evaluateAll((all) => all.map((a) => a.getAttribute("href")));
    expect(targets).toEqual(["#servicios", "#experiencia", "#preguntas", "#contacto"]);
    for (const target of targets) await expect(page.locator(target ?? "")).toHaveCount(1);
    await expect(footer.getByText(`© ${new Date().getFullYear()} Wowi`)).toBeVisible();
  });

  test("the footer links are big enough to tap on mobile", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 900, "Checked on mobile");
    const links = page.getByRole("contentinfo").getByRole("navigation").getByRole("link");
    for (const link of await links.all()) {
      const box = await link.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
  });

  test("the footer has no serious accessibility problems", async ({ page }) => {
    await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
    const result = await new AxeBuilder({ page }).include("footer").analyze();
    const serious = result.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(serious).toEqual([]);
  });
});
