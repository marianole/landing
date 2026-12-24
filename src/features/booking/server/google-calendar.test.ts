import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { createMeeting, isConfirmedEvent } = await import("./google-calendar");

const meeting = {
  start: new Date("2026-12-21T13:00:00Z"),
  end: new Date("2026-12-21T13:30:00Z"),
  name: "Ana Pérez",
  whatsapp: "11 2345 6789",
  email: "ana@mail.com",
};

/** Google answers the token request, and the event request with `event`. */
function mockGoogle(event: unknown) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) =>
      url.startsWith("https://oauth2.googleapis.com/")
        ? Response.json({ access_token: "token", expires_in: 3600 })
        : Response.json(event),
    ),
  );
}

describe("created event", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("counts only with an id and status confirmed", () => {
    expect(isConfirmedEvent({ id: "abc", status: "confirmed" })).toBe(true);
    expect(isConfirmedEvent({ id: "abc", status: "tentative" })).toBe(false);
    expect(isConfirmedEvent({ id: "abc", status: "cancelled" })).toBe(false);
    expect(isConfirmedEvent({ id: "", status: "confirmed" })).toBe(false);
    expect(isConfirmedEvent({ status: "confirmed" })).toBe(false);
    expect(isConfirmedEvent(null)).toBe(false);
    expect(isConfirmedEvent("confirmed")).toBe(false);
  });

  it("createMeeting fails unless Google confirms the event", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "id");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "secret");
    vi.stubEnv("GOOGLE_REFRESH_TOKEN", "refresh");
    mockGoogle({ kind: "calendar#event" });
    await expect(createMeeting(meeting)).rejects.toThrow("event_not_confirmed");
    mockGoogle({ id: "abc", status: "confirmed" });
    await expect(createMeeting(meeting)).resolves.toBeUndefined();
  });
});
