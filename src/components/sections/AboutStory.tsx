"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore, type FocusEvent } from "react";
import type { AboutScene } from "@/content/about";
import styles from "./AboutStory.module.css";

type Props = {
  scenes: readonly AboutScene[];
  /** Accessible name of each dot, in the same order as the scenes. */
  labels: readonly string[];
};

/** How often it moves on to the next scene by itself, as in sketch v31. */
const sceneDuration = 3600;

const query = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(notify: () => void) {
  const mq = window.matchMedia(query);
  mq.addEventListener("change", notify);
  return () => mq.removeEventListener("change", notify);
}

/**
 * About story: one scene at a time, with the mascot and a speech bubble.
 * Approved exception to diseno.md: scenes advance on their own every 3.6 s and the mascot
 * bounces in, as in the sketch. Pauses on hover or with focus inside.
 * With reduced motion it doesn't advance on its own: scenes are picked with the dots.
 */
export function AboutStory({ scenes, labels }: Props) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [round, setRound] = useState(0);
  const reduced = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(query).matches,
    () => true,
  );
  const total = scenes.length;

  useEffect(() => {
    if (paused || reduced || total < 2) return;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % total), sceneDuration);
    return () => window.clearTimeout(id);
  }, [active, paused, reduced, total, round]);

  function select(index: number) {
    setActive(index);
    setRound((r) => r + 1);
  }

  function onBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
  }

  return (
    <div
      className={styles.story}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={onBlur}
    >
      <div className={styles.circle} aria-hidden="true" />
      {scenes.map((scene, i) => {
        const visible = i === active;
        const left = i === total - 1;
        return (
          <div
            key={scene.title}
            className={[
              styles.scene,
              visible ? styles.active : undefined,
              left ? styles.left : undefined,
            ]
              .filter(Boolean)
              .join(" ")}
            aria-hidden={!visible}
            inert={!visible}
          >
            <Image
              src={scene.image.src}
              width={scene.image.width}
              height={scene.image.height}
              alt=""
              sizes={`${Math.ceil((300 * scene.image.width) / scene.image.height)}px`}
              className={styles.mascot}
            />
            <p className={styles.bubble}>
              <strong className={styles.bubbleTitle}>{scene.title}</strong>
              <span className={styles.bubbleText}>{scene.text}</span>
            </p>
          </div>
        );
      })}
      <div className={styles.dots}>
        {scenes.map((scene, i) => (
          <button
            key={scene.title}
            type="button"
            className={styles.dot}
            aria-label={labels[i]}
            aria-pressed={i === active}
            onClick={() => select(i)}
          />
        ))}
      </div>
    </div>
  );
}
