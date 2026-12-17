/** How the browser reads the booking API's answer. */

/**
 * Whether the booking API confirmed the meeting: only 201 with `{ ok: true }`. Anything else
 * (another status, a body that isn't JSON or doesn't say ok) is not a booking.
 */
export async function isBooked(response: Response): Promise<boolean> {
  if (response.status !== 201) return false;
  try {
    const data: unknown = await response.json();
    return typeof data === "object" && data !== null && "ok" in data && data.ok === true;
  } catch {
    return false;
  }
}
