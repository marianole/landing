import "server-only";
import { TURNSTILE_ACTION } from "@/features/booking/lib/turnstile-widget";

/**
 * Cloudflare Turnstile check for the booking form, with plain fetch (no SDK).
 * The secret comes only from `TURNSTILE_SECRET_KEY` (see docs/google-calendar-setup.md).
 * Never log the token or what people wrote.
 */

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TIMEOUT_MS = 10_000;
/** Cloudflare's official test secret that always passes. Only outside production. */
const TEST_SECRET = "1x0000000000000000000000000000000AA";

/** The Turnstile secret is not set in production: bookings can't be checked, so none go in. */
export class TurnstileNotConfiguredError extends Error {
  constructor() {
    super("turnstile_not_configured");
    this.name = "TurnstileNotConfiguredError";
  }
}

/** The secret to use: the real one, or the always-pass test one outside production only. */
function secret(): { value: string; test: boolean } {
  const value = process.env.TURNSTILE_SECRET_KEY;
  if (value) return { value, test: false };
  if (process.env.NODE_ENV !== "production") return { value: TEST_SECRET, test: true };
  throw new TurnstileNotConfiguredError();
}

type Check = {
  token: string;
  /** The client's IP, or "unknown". */
  ip: string;
  /** The host the form was sent to, to compare with the one the widget ran on. */
  host: string | null;
};

/**
 * Whether Cloudflare confirms the token: `success` must be true and, when Cloudflare reports
 * them, the action and the hostname must match this site. Throws only when the secret is
 * missing in production; any other problem (timeout, bad answer) counts as not confirmed.
 */
export async function verifyTurnstile({ token, ip, host }: Check): Promise<boolean> {
  const { value, test } = secret();
  const body = new URLSearchParams({ secret: value, response: token });
  if (ip !== "unknown") body.set("remoteip", ip);

  let data: unknown;
  try {
    const response = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return false;
    data = await response.json();
  } catch {
    return false;
  }
  return isValidOutcome(data, { test, host });
}

/** Checks Cloudflare's answer. The test keys report a fixed hostname, so it's skipped there. */
export function isValidOutcome(
  data: unknown,
  { test, host }: { test: boolean; host: string | null },
): boolean {
  if (typeof data !== "object" || data === null) return false;
  const outcome = data as { success?: unknown; action?: unknown; hostname?: unknown };
  if (outcome.success !== true) return false;
  if (typeof outcome.action === "string" && outcome.action !== "") {
    if (outcome.action !== TURNSTILE_ACTION) return false;
  }
  if (!test && host && typeof outcome.hostname === "string" && outcome.hostname !== "") {
    if (outcome.hostname.toLowerCase() !== host.toLowerCase()) return false;
  }
  return true;
}
