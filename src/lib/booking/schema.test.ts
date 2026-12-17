import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bookingApiSchema, bookingRequestSchema, fieldErrors, monthQuerySchema } from "./schema";

const valid = {
  start: "2026-12-21T13:00:00.000Z",
  name: "Ana Pérez",
  whatsapp: "11 2345 6789",
  email: "ana@mail.com",
  idea: "Una tienda online",
  website: "",
};

function errorsOf(input: Record<string, unknown>) {
  const result = bookingRequestSchema.safeParse(input);
  return result.success ? {} : fieldErrors(result.error);
}

describe("booking schema", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-17T01:30:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("accepts a complete request, with or without the idea", () => {
    expect(bookingRequestSchema.safeParse(valid).success).toBe(true);
    const required: Record<string, unknown> = { ...valid };
    delete required.idea;
    delete required.website;
    expect(bookingRequestSchema.safeParse(required).success).toBe(true);
  });

  it("trims the text fields", () => {
    const result = bookingRequestSchema.parse({ ...valid, name: "  Ana Pérez  " });
    expect(result.name).toBe("Ana Pérez");
  });

  it("explains what to fix in each field", () => {
    expect(errorsOf({ ...valid, name: "" }).name).toBe("Completá tu nombre.");
    expect(errorsOf({ ...valid, name: "A" }).name).toBe("Escribí tu nombre y apellido.");
    expect(errorsOf({ ...valid, whatsapp: "" }).whatsapp).toBe("Completá tu WhatsApp.");
    expect(errorsOf({ ...valid, whatsapp: "11-abc" }).whatsapp).toMatch(/^Revisá tu WhatsApp/);
    expect(errorsOf({ ...valid, email: "" }).email).toMatch(/^Completá tu email/);
    expect(errorsOf({ ...valid, email: "ana.mail.com" }).email).toBe("Al email le falta la @");
    expect(errorsOf({ ...valid, email: "ana@mail" }).email).toMatch(/^Revisá tu email/);
    expect(errorsOf({ ...valid, idea: "x".repeat(501) }).idea).toMatch(/500 letras/);
  });

  it("rejects links in the name and in the idea", () => {
    const nameLink = "Escribí solo tu nombre, sin links.";
    const ideaLink = "Sacá los links del mensaje. Nos los pasás en la charla.";
    for (const name of [
      "Ana https://spam.com",
      "Ana http://spam.com",
      "www.spam.com",
      "Ana spam.com/oferta",
      "ana@spam.com",
    ]) {
      expect(errorsOf({ ...valid, name }).name).toBe(nameLink);
    }
    for (const idea of [
      "Mirá https://tienda.com",
      "Algo como www.tienda.com",
      "Como bit.ly/abc",
      "Como TIENDA.COM.AR/productos",
    ]) {
      expect(errorsOf({ ...valid, idea }).idea).toBe(ideaLink);
    }
  });

  it("keeps ordinary names and ideas", () => {
    for (const name of ["María José O'Neill", "Ana Pérez-Gómez", "J. R. Martínez"]) {
      expect(errorsOf({ ...valid, name }).name).toBeUndefined();
    }
    for (const idea of ["Una tienda online. Vendo ropa.", "Tengo logo y fotos, 3 productos."]) {
      expect(errorsOf({ ...valid, idea }).idea).toBeUndefined();
    }
  });

  it("turns control characters and newlines in the name into single spaces", () => {
    const result = bookingRequestSchema.parse({ ...valid, name: "Ana\n\tPérez\u0000 \u007f" });
    expect(result.name).toBe("Ana Pérez");
  });

  it("asks the API for the robot-check token", () => {
    expect(bookingApiSchema.safeParse(valid).success).toBe(false);
    expect(bookingApiSchema.safeParse({ ...valid, turnstileToken: "" }).success).toBe(false);
    expect(bookingApiSchema.safeParse({ ...valid, turnstileToken: "x".repeat(2049) }).success).toBe(
      false,
    );
    expect(bookingApiSchema.safeParse({ ...valid, turnstileToken: "token" }).success).toBe(true);
  });

  it("requires the email (the invite goes there)", () => {
    const rest: Record<string, unknown> = { ...valid };
    delete rest.email;
    expect(bookingRequestSchema.safeParse(rest).success).toBe(false);
  });

  it("rejects slots people can't book", () => {
    expect(errorsOf({ ...valid, start: "2026-12-21T13:30:00.000Z" }).start).toBeDefined();
    expect(errorsOf({ ...valid, start: "2026-12-19T13:00:00.000Z" }).start).toBeDefined();
  });

  it("rejects a filled anti-spam field", () => {
    expect(bookingRequestSchema.safeParse({ ...valid, website: "spam" }).success).toBe(false);
  });

  it("checks the month query", () => {
    expect(monthQuerySchema.safeParse("2026-12").success).toBe(true);
    expect(monthQuerySchema.safeParse("2026-13").success).toBe(false);
    expect(monthQuerySchema.safeParse("12-2026").success).toBe(false);
  });
});
