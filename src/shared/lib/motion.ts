/** Browser checks shared by the animated pieces. Safe to call on the server (they return false). */

export const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

/** True when the person asked the system for reduced motion. Reads the current value. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia(reducedMotionQuery).matches;
}

/** Calls `listener` whenever the reduced-motion preference changes. Returns the unsubscribe. */
export function onReducedMotionChange(listener: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

/** True when the browser can tell when something scrolls into view. */
export function canObserveIntersections(): boolean {
  return typeof IntersectionObserver !== "undefined";
}

/** True when a box is at least partly inside the screen height (vertically). */
export function isOnScreen(box: { top: number; bottom: number }, viewportHeight: number): boolean {
  return box.top < viewportHeight && box.bottom > 0;
}
