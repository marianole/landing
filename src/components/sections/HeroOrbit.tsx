"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type ReactNode,
} from "react";
import type { OrbitBadge, OrbitPauseCopy } from "@/content/hero";
import { orbitPosition, orbitVariables, turnDuration } from "@/lib/orbit";
import styles from "./HeroOrbit.module.css";

type Props = {
  /** List name for screen readers. */
  label: string;
  badges: readonly OrbitBadge[];
  pause: OrbitPauseCopy;
  /** What goes in the center (the mascot). */
  children: ReactNode;
};

type Brakes = { hover: boolean; focus: boolean; button: boolean; visible: boolean };

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

/** Requested image size: the largest badge icon (desktop `--badge-image`). */
const imageSizes = "56px";

/**
 * Hero orbit (approved exception in diseno.md): the badges slowly turn around the mascot.
 * It stops on hover, with focus inside, off screen and with the pause button. With reduced
 * motion it stays still. The initial positions are rendered on the server: if JavaScript
 * fails, everything looks the same, just not turning. The loop only updates CSS variables.
 */
export function HeroOrbit({ label, badges, pause, children }: Props) {
  const total = badges.length;
  const cards = useRef<(HTMLLIElement | null)[]>([]);
  const brakes = useRef<Brakes>({ hover: false, focus: false, button: false, visible: false });
  const update = useRef<() => void>(() => {});
  const orbitRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const orbit = orbitRef.current;
    if (!orbit) return;
    const reducedMotion = window.matchMedia(reducedMotionQuery);
    let angle = 0;
    let frame: number | undefined;
    let last = 0;

    function paint() {
      cards.current.forEach((card, i) => {
        if (!card) return;
        const variables = orbitVariables(orbitPosition(angle, i, total));
        for (const [name, value] of Object.entries(variables)) {
          card.style.setProperty(name, value);
        }
      });
    }

    function step(time: number) {
      const dt = Math.min(50, Math.max(0, time - last));
      last = time;
      angle += (dt * 2 * Math.PI) / turnDuration;
      paint();
      frame = window.requestAnimationFrame(step);
    }

    function check() {
      const b = brakes.current;
      const runs = !b.hover && !b.focus && !b.button && b.visible && !reducedMotion.matches;
      if (runs && frame === undefined) {
        last = performance.now();
        frame = window.requestAnimationFrame(step);
      } else if (!runs && frame !== undefined) {
        window.cancelAnimationFrame(frame);
        frame = undefined;
      }
    }

    update.current = check;
    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver === "undefined") {
      brakes.current.visible = true;
    } else {
      observer = new IntersectionObserver((entries) => {
        brakes.current.visible = entries.some((e) => e.isIntersecting);
        check();
      });
      observer.observe(orbit);
    }
    reducedMotion.addEventListener("change", check);
    check();

    return () => {
      observer?.disconnect();
      reducedMotion.removeEventListener("change", check);
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      update.current = () => {};
    };
  }, [total]);

  function brake(reason: keyof Brakes, value: boolean) {
    brakes.current[reason] = value;
    update.current();
  }

  function onBlur(event: FocusEvent<HTMLDivElement>) {
    const target = event.relatedTarget;
    if (target instanceof Node && event.currentTarget.contains(target)) return;
    brake("focus", false);
  }

  function togglePause() {
    const next = !paused;
    setPaused(next);
    brake("button", next);
  }

  const pauseCopy = paused ? pause.resume : pause.pause;

  return (
    <div className={styles.root}>
      <div
        ref={orbitRef}
        className={styles.orbit}
        onMouseEnter={() => brake("hover", true)}
        onMouseLeave={() => brake("hover", false)}
        onFocus={() => brake("focus", true)}
        onBlur={onBlur}
      >
        <div className={styles.bars} aria-hidden="true">
          <i className={styles.bar} />
          <i className={styles.bar} />
          <i className={styles.bar} />
          <i className={styles.bar} />
          <i className={styles.bar} />
        </div>
        <i className={styles.ring} aria-hidden="true" />
        <div className={styles.center}>{children}</div>
        <ul className={styles.badges} aria-label={label}>
          {badges.map((badge, i) => (
            <li
              key={badge.text}
              ref={(element) => {
                cards.current[i] = element;
              }}
              className={styles.badge}
              style={orbitVariables(orbitPosition(0, i, total)) as CSSProperties}
            >
              <Image
                src={badge.image.src}
                width={badge.image.width}
                height={badge.image.height}
                alt=""
                sizes={imageSizes}
                className={styles.image}
              />
              <span className={styles.text}>{badge.text}</span>
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        className={styles.pause}
        onClick={togglePause}
        aria-label={pauseCopy.label}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={styles.icon}>
          {paused ? (
            <path d="M8 5.5v13l10.5-6.5z" />
          ) : (
            <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
          )}
        </svg>
        {pauseCopy.text}
      </button>
    </div>
  );
}
