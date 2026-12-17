import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { isValidOutcome, verifyTurnstile, TurnstileNotConfiguredError } =
  await import("./turnstile");

const real = { test: false, host: "cuddie.example" };

describe("Turnstile outcome", () => {
  it("passes only with success true", () => {
    expect(isValidOutcome({ success: true }, real)).toBe(true);
    expect(isValidOutcome({ success: false }, real)).toBe(false);
    expect(isValidOutcome({ success: "true" }, real)).toBe(false);
    expect(isValidOutcome(null, real)).toBe(false);
  });

  it("checks the action and the hostname when Cloudflare reports them", () => {
    expect(
      isValidOutcome({ success: true, action: "booking", hostname: "cuddie.example" }, real),
    ).toBe(true);
    expect(isValidOutcome({ success: true, action: "login" }, real)).toBe(false);
    expect(isValidOutcome({ success: true, hostname: "other.example" }, real)).toBe(false);
    // The test keys report a fixed hostname.
    expect(
      isValidOutcome({ success: true, hostname: "example.com" }, { test: true, host: "x" }),
    ).toBe(true);
  });
});

describe("Turnstile verification", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("never skips the check in production without the secret", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    await expect(verifyTurnstile({ token: "t", ip: "1.2.3.4", host: null })).rejects.toBeInstanceOf(
      TurnstileNotConfiguredError,
    );
  });

  it("sends the secret, the token and the IP, and fails closed on errors", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ success: true }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await verifyTurnstile({ token: "t", ip: "1.2.3.4", host: null })).toBe(true);
    const body = fetchMock.mock.calls[0]?.[1]?.body as URLSearchParams;
    expect(body.get("secret")).toBe("secret");
    expect(body.get("response")).toBe("t");
    expect(body.get("remoteip")).toBe("1.2.3.4");

    fetchMock.mockResolvedValue(new Response("", { status: 500 }));
    expect(await verifyTurnstile({ token: "t", ip: "1.2.3.4", host: null })).toBe(false);
    fetchMock.mockRejectedValue(new Error("timeout"));
    expect(await verifyTurnstile({ token: "t", ip: "1.2.3.4", host: null })).toBe(false);
  });
});
