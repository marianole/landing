"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { AboutPart } from "@/content/about";
import styles from "./AboutManifesto.module.css";

type Props = {
  parts: readonly AboutPart[];
};

type Piece =
  | { kind: "space"; text: string }
  | { kind: "word"; text: string; highlight: boolean; index: number };

/** Splits the sentence into words and the spaces between them (kept as text, to be read normally). */
function toPieces(parts: readonly AboutPart[]): Piece[] {
  const pieces: Piece[] = [];
  let index = 0;
  for (const part of parts) {
    for (const text of part.text.split(/(\s+)/)) {
      if (!text) continue;
      if (/^\s+$/.test(text)) pieces.push({ kind: "space", text });
      else pieces.push({ kind: "word", text, highlight: part.highlight === true, index: index++ });
    }
  }
  return pieces;
}

/** Tilt each word falls with, as in the sketch: from -15 to 14 degrees. */
function tilt(index: number) {
  return `${((index * 37) % 30) - 15}deg`;
}

/**
 * The About sentence: as you scroll, its words fall into place one by one.
 * The full sentence is in the server HTML and visible. Words only hide once this has
 * mounted (data-fall), and never with reduced motion.
 */
export function AboutManifesto({ parts }: Props) {
  const ref = useRef<HTMLParagraphElement>(null);
  /** How many words are in place. `null` = no animation: everything visible. */
  const [lit, setLit] = useState<number | null>(null);
  const pieces = toPieces(parts);
  const total = pieces.filter((piece) => piece.kind === "word").length;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const height = window.innerHeight;
      const progress = (height * 0.92 - element.getBoundingClientRect().top) / (height * 0.55);
      setLit(Math.round(Math.max(0, Math.min(1, progress)) * total));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [total]);

  return (
    <p ref={ref} className={styles.text} data-fall={lit === null ? undefined : ""}>
      {pieces.map((piece, i) => {
        if (piece.kind === "space") return piece.text;
        const { index } = piece;
        const classes = [
          styles.word,
          piece.highlight ? styles.highlight : undefined,
          lit !== null && index < lit ? styles.on : undefined,
        ]
          .filter(Boolean)
          .join(" ");
        return (
          <span key={i} className={classes} style={{ "--tilt": tilt(index) } as CSSProperties}>
            {piece.text}
          </span>
        );
      })}
    </p>
  );
}
