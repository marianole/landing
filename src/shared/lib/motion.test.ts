import { afterEach, describe, expect, it, vi } from "vitest";
import {
  canObserveIntersections,
  isOnScreen,
  onReducedMotionChange,
  prefersReducedMotion,
  reducedMotionQuery,
} from "./motion";

/** A minimal window with a matchMedia that answers `matches` and keeps its listeners. */
function stubWindow(matches: boolean) {
  const listeners = new Set<() => void>();
  const matchMedia = vi.fn((query: string) => ({
    media: query,
    matches,
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  }));
  vi.stubGlobal("window", { matchMedia });
  return { matchMedia, listeners };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("prefersReducedMotion", () => {
  it("is false on the server (no window)", () => {
    expect(prefersReducedMotion()).toBe(false);
  });

  it("reads the reduced-motion media query", () => {
    const { matchMedia } = stubWindow(true);
    expect(prefersReducedMotion()).toBe(true);
    expect(matchMedia).toHaveBeenCalledWith(reducedMotionQuery);
  });

  it("is false when the person did not ask for reduced motion", () => {
    stubWindow(false);
    expect(prefersReducedMotion()).toBe(false);
  });
});

describe("onReducedMotionChange", () => {
  it("does nothing on the server", () => {
    const unsubscribe = onReducedMotionChange(() => {});
    expect(() => unsubscribe()).not.toThrow();
  });

  it("adds the listener and removes it on unsubscribe", () => {
    const { listeners } = stubWindow(false);
    const listener = () => {};
    const unsubscribe = onReducedMotionChange(listener);
    expect(listeners.has(listener)).toBe(true);
    unsubscribe();
    expect(listeners.has(listener)).toBe(false);
  });
});

describe("canObserveIntersections", () => {
  it("is false without IntersectionObserver", () => {
    expect(canObserveIntersections()).toBe(false);
  });

  it("is true when the browser has IntersectionObserver", () => {
    vi.stubGlobal("IntersectionObserver", class {});
    expect(canObserveIntersections()).toBe(true);
  });
});

describe("isOnScreen", () => {
  it("is true when the box crosses the screen", () => {
    expect(isOnScreen({ top: -10, bottom: 10 }, 800)).toBe(true);
    expect(isOnScreen({ top: 790, bottom: 900 }, 800)).toBe(true);
  });

  it("is false when the box is below or above the screen", () => {
    expect(isOnScreen({ top: 800, bottom: 900 }, 800)).toBe(false);
    expect(isOnScreen({ top: -100, bottom: 0 }, 800)).toBe(false);
  });
});
