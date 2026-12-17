import { describe, expect, it } from "vitest";
import { clientIp, createRateLimiter } from "./rate-limit";

describe("rate limit", () => {
  it("allows up to the limit per key inside the window", () => {
    const allow = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(allow("a", 0)).toBe(true);
    expect(allow("a", 10)).toBe(true);
    expect(allow("a", 20)).toBe(false);
    expect(allow("b", 20)).toBe(true);
    expect(allow("a", 1001)).toBe(true);
  });

  it("prefers the headers the hosting proxy sets", () => {
    expect(
      clientIp(
        new Headers({
          "cf-connecting-ip": "9.9.9.9",
          "x-real-ip": "5.6.7.8",
          "x-forwarded-for": "1.2.3.4, 10.0.0.1",
        }),
      ),
    ).toBe("9.9.9.9");
    expect(
      clientIp(new Headers({ "x-real-ip": "5.6.7.8", "x-forwarded-for": "1.2.3.4, 10.0.0.1" })),
    ).toBe("5.6.7.8");
    expect(clientIp(new Headers())).toBe("unknown");
  });

  it("never trusts the first (client-written) entry of x-forwarded-for", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" }))).toBe("10.0.0.1");
    expect(clientIp(new Headers({ "x-forwarded-for": "10.0.0.1" }))).toBe("10.0.0.1");
  });
});
