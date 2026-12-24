/**
 * Browser side of Cloudflare Turnstile (the robot check of the booking form). The site key is
 * public by design (Cloudflare shows it in the page); the secret lives only on the server.
 */

/** Cloudflare's script, rendered by hand ("explicit") inside the form step. */
export const TURNSTILE_SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** The action the widget reports, checked again on the server. */
export const TURNSTILE_ACTION = "booking";
/** Cloudflare's official test site key that always passes. Only outside production. */
const TEST_SITE_KEY = "1x00000000000000000000AA";

/** The site key to use, or null in production when it's missing (then nothing can be booked). */
export function turnstileSiteKey(): string | null {
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (key) return key;
  return process.env.NODE_ENV !== "production" ? TEST_SITE_KEY : null;
}
