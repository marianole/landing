"use client";

import { useEffect, useEffectEvent, type RefObject } from "react";
import { canObserveIntersections, prefersReducedMotion } from "@/shared/lib/motion";

export type InViewOptions<T extends HTMLElement> = {
  /** How much of each target must be on screen to count as in view (IntersectionObserver). */
  threshold?: number;
  /** Grows or shrinks the screen area that counts as in view (IntersectionObserver rootMargin). */
  rootMargin?: string;
  /** Stop watching a target the first time it comes into view. */
  once?: boolean;
  /** Without motion there is nothing to trigger: do nothing at all (the default). */
  skipWithReducedMotion?: boolean;
  /** What to watch inside the element (the element itself by default). */
  targets?: (element: T) => HTMLElement[];
  /** Runs once before watching starts. Returning `false` skips watching altogether. */
  start?: (element: T, targets: HTMLElement[]) => boolean | void;
  /** Runs each time a target comes into or goes out of view. */
  onChange: (target: HTMLElement, inView: boolean) => void;
  /** Undoes what `start` and `onChange` did, when the element goes away. */
  stop?: (element: T, targets: HTMLElement[]) => void;
};

/**
 * Watches when an element (or some elements inside it) scrolls into view, for the sketch's
 * animations. The callbacks change the DOM directly (data attributes), so the server HTML
 * stays as is when JavaScript fails. Without IntersectionObserver nothing runs, and by default
 * nothing runs with reduced motion either.
 */
export function useInView<T extends HTMLElement>(
  ref: RefObject<T | null>,
  {
    threshold,
    rootMargin,
    once = false,
    skipWithReducedMotion = true,
    targets,
    start,
    onChange,
    stop,
  }: InViewOptions<T>,
) {
  const findTargets = useEffectEvent((element: T) => (targets ? targets(element) : [element]));
  const onStart = useEffectEvent((element: T, watched: HTMLElement[]) =>
    start ? start(element, watched) : undefined,
  );
  const onEntry = useEffectEvent((target: HTMLElement, inView: boolean) =>
    onChange(target, inView),
  );
  const onStop = useEffectEvent((element: T, watched: HTMLElement[]) => stop?.(element, watched));

  useEffect(() => {
    const element = ref.current;
    if (!element || !canObserveIntersections()) return;
    if (skipWithReducedMotion && prefersReducedMotion()) return;

    const watched = findTargets(element);
    if (onStart(element, watched) === false) return;

    const options: IntersectionObserverInit = {};
    if (threshold !== undefined) options.threshold = threshold;
    if (rootMargin !== undefined) options.rootMargin = rootMargin;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const target = entry.target as HTMLElement;
        onEntry(target, entry.isIntersecting);
        if (once && entry.isIntersecting) observer.unobserve(target);
      }
    }, options);
    for (const target of watched) observer.observe(target);

    return () => {
      observer.disconnect();
      onStop(element, watched);
    };
  }, [ref, threshold, rootMargin, once, skipWithReducedMotion]);
}
