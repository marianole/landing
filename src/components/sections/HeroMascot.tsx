"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type AnimationEvent,
  type CSSProperties,
} from "react";
import styles from "./HeroMascot.module.css";

type Props = {
  alt: string;
  greeting: string;
  className?: string;
  /** Violet circle behind the mascot. Not used inside the Hero orbit. */
  circle?: boolean;
};

type CuddleKind = "hearts" | "sparkles";

type Particle = {
  id: number;
  kind: CuddleKind;
  text: string;
  style: CSSProperties;
};

/** Cuddles alternate: first the bubble with hearts, then sparkles without a bubble. */
const cuddles: readonly { withBubble: boolean; effect: CuddleKind }[] = [
  { withBubble: true, effect: "hearts" },
  { withBubble: false, effect: "sparkles" },
];

/** Timings from sketch v31, in milliseconds. */
const timings = {
  firstWave: 2200,
  everyWave: 7000,
  pauseAfterTap: 4000,
  bubble: 1900,
  laughStep: 150,
  laughSteps: 8,
  particle: 1800,
};

const images = [
  { src: "/img/mascot-waving.webp", width: 572, height: 640 },
  { src: "/img/mascot-laughing-1.webp", width: 494, height: 554 },
  { src: "/img/mascot-laughing-2.webp", width: 494, height: 554 },
] as const;

/** Mascot width in the Hero orbit (`--orbit-mascot`). */
const sizes = "(max-width: 900px) 220px, 340px";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Hero mascot (approved exception: copy of sketch v31).
 * Floats, waves on its own every 7 s, and when tapped it laughs and gets cuddles.
 * With reduced motion it doesn't float, doesn't wave on its own and releases no particles.
 * The automatic wave isn't announced; only the bubble is announced when the person taps it.
 */
export function HeroMascot({ alt, greeting, className, circle = true }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timers = useRef(new Set<number>());
  const laughRef = useRef<number | undefined>(undefined);
  const bubbleRef = useRef<number | undefined>(undefined);
  const lastTap = useRef(0);
  const cuddleRound = useRef(0);
  const particleId = useRef(0);

  const [pose, setPose] = useState(0);
  const [bubble, setBubble] = useState({ text: "", visible: false });
  const [announcement, setAnnouncement] = useState("");
  const [handRound, setHandRound] = useState(0);
  const [particles, setParticles] = useState<Particle[]>([]);

  const wait = useCallback((action: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      action();
    }, ms);
    timers.current.add(id);
    return id;
  }, []);

  /** Restarts a mascot animation without losing the button's focus. */
  const animate = useCallback((animationClass: string | undefined) => {
    const button = buttonRef.current;
    if (!button || !animationClass) return;
    button.classList.remove(styles.cuddle ?? "", styles.wave ?? "");
    void button.offsetWidth;
    button.classList.add(animationClass);
  }, []);

  const showBubble = useCallback(
    (text: string) => {
      window.clearTimeout(bubbleRef.current);
      setBubble({ text, visible: true });
      bubbleRef.current = wait(() => setBubble((b) => ({ ...b, visible: false })), timings.bubble);
    },
    [wait],
  );

  const laugh = useCallback(() => {
    window.clearInterval(laughRef.current);
    let step = 0;
    setPose(1);
    laughRef.current = window.setInterval(() => {
      step += 1;
      if (step >= timings.laughSteps) {
        window.clearInterval(laughRef.current);
        setPose(0);
        return;
      }
      setPose(step % 2 ? 2 : 1);
    }, timings.laughStep);
  }, []);

  const releaseParticles = useCallback(
    (kind: CuddleKind) => {
      const stage = stageRef.current;
      const button = buttonRef.current;
      if (!stage || !button) return;
      const r = stage.getBoundingClientRect();
      const m = button.getBoundingClientRect();
      const sparkles = kind === "sparkles";
      const count = sparkles ? 16 : 7;
      const created: Particle[] = [];
      for (let k = 0; k < count; k++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = sparkles ? 80 + Math.random() * 90 : 0;
        const dx = sparkles ? Math.cos(angle) * radius : (Math.random() - 0.5) * 90;
        const dy = sparkles ? Math.sin(angle) * radius : -150;
        const colored = sparkles || k % 3 === 2;
        particleId.current += 1;
        created.push({
          id: particleId.current,
          kind,
          text: sparkles ? (["✦", "✧", "✦", "⋆"][k % 4] ?? "✦") : (["♥", "♥", "✦"][k % 3] ?? "♥"),
          style: {
            left: `${m.left - r.left + m.width * (sparkles ? 0.5 : 0.3 + Math.random() * 0.4)}px`,
            top: `${m.top - r.top + m.height * (sparkles ? 0.35 : 0.25)}px`,
            animationDelay: `${k * (sparkles ? 25 : 70)}ms`,
            color: colored ? (k % 2 ? "var(--lime)" : "var(--mascot-sparkle)") : undefined,
            "--dx": `${dx.toFixed(0)}px`,
            "--dy": `${dy.toFixed(0)}px`,
          } as CSSProperties,
        });
      }
      const ids = new Set(created.map((p) => p.id));
      setParticles((current) => [...current, ...created]);
      wait(
        () => setParticles((current) => current.filter((p) => !ids.has(p.id))),
        timings.particle,
      );
    },
    [wait],
  );

  function cuddle() {
    lastTap.current = Date.now();
    const next = cuddles[cuddleRound.current % cuddles.length] ?? cuddles[0];
    cuddleRound.current += 1;
    laugh();
    if (next?.withBubble) {
      showBubble(greeting);
      setAnnouncement(greeting);
    } else {
      window.clearTimeout(bubbleRef.current);
      setBubble((b) => ({ ...b, visible: false }));
      setAnnouncement("");
    }
    if (prefersReducedMotion()) return;
    animate(styles.cuddle);
    if (next) releaseParticles(next.effect);
  }

  useEffect(() => {
    const pending = timers.current;

    function waveHello() {
      if (prefersReducedMotion() || Date.now() - lastTap.current < timings.pauseAfterTap) return;
      animate(styles.wave);
      setHandRound((v) => v + 1);
      showBubble(greeting);
    }

    wait(waveHello, timings.firstWave);
    const interval = window.setInterval(waveHello, timings.everyWave);
    return () => {
      window.clearInterval(interval);
      window.clearInterval(laughRef.current);
      pending.forEach((id) => window.clearTimeout(id));
      pending.clear();
    };
  }, [animate, wait, showBubble, greeting]);

  function onAnimationEnd(event: AnimationEvent<HTMLButtonElement>) {
    if (event.target !== event.currentTarget) return;
    event.currentTarget.classList.remove(styles.cuddle ?? "", styles.wave ?? "");
  }

  return (
    <div ref={stageRef} className={[styles.stage, className].filter(Boolean).join(" ")}>
      {circle ? <div className={styles.circle} aria-hidden="true" /> : null}
      <button
        ref={buttonRef}
        type="button"
        className={styles.mascot}
        onClick={cuddle}
        onAnimationEnd={onAnimationEnd}
      >
        {images.map((image, i) => (
          <Image
            key={image.src}
            src={image.src}
            width={image.width}
            height={image.height}
            alt={i === 0 ? alt : ""}
            sizes={sizes}
            preload={i === 0}
            className={[styles.image, pose === i ? undefined : styles.hidden]
              .filter(Boolean)
              .join(" ")}
          />
        ))}
      </button>
      <span
        className={[styles.bubble, bubble.visible ? styles.bubbleVisible : undefined]
          .filter(Boolean)
          .join(" ")}
        aria-hidden="true"
      >
        {bubble.text}
      </span>
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
      {handRound > 0 ? (
        <span key={handRound} className={styles.hand} aria-hidden="true">
          👋
        </span>
      ) : null}
      {particles.map((p) => (
        <span
          key={p.id}
          className={[styles.particle, p.kind === "sparkles" ? styles.sparkle : undefined]
            .filter(Boolean)
            .join(" ")}
          style={p.style}
          aria-hidden="true"
        >
          {p.text}
        </span>
      ))}
    </div>
  );
}
