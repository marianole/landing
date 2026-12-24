"use client";

import { useSyncExternalStore } from "react";
import { onReducedMotionChange, prefersReducedMotion } from "@/shared/lib/motion";

/**
 * Whether the person prefers reduced motion, kept up to date when the setting changes.
 * False on the server and while hydrating (the server HTML is the still version anyway).
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(onReducedMotionChange, prefersReducedMotion, () => false);
}
