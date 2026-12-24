import { describe, expect, it } from "vitest";
import { isBooked } from "./response";

function answer(status: number, body: string) {
  return new Response(body, { status, headers: { "Content-Type": "application/json" } });
}

describe("booking answer", () => {
  it("is a booking only with 201 and { ok: true }", async () => {
    expect(await isBooked(answer(201, '{"ok":true}'))).toBe(true);
  });

  it("is never a booking with another status, even if it says ok", async () => {
    for (const status of [200, 202, 204, 400, 403, 409, 429, 500, 503]) {
      const body = status === 204 ? null : '{"ok":true}';
      const response = new Response(body, { status });
      expect(await isBooked(response)).toBe(false);
    }
  });

  it("is not a booking when the body doesn't confirm it", async () => {
    expect(await isBooked(answer(201, "{}"))).toBe(false);
    expect(await isBooked(answer(201, '{"ok":"true"}'))).toBe(false);
    expect(await isBooked(answer(201, "not json"))).toBe(false);
    expect(await isBooked(answer(201, ""))).toBe(false);
  });
});
