/** One full turn of the Hero orbit, in milliseconds (as in the design). */
export const turnDuration = 48000;

export type OrbitPosition = {
  /** Cosine and sine of the angle: the position on the ellipse. */
  cos: number;
  sin: number;
  /** Badges in front look bigger and more opaque. */
  scale: number;
  opacity: number;
  /** Tilt in degrees. */
  tilt: number;
  /** In front of or behind the mascot (the z-index values are tokens: --orbit-layer-*). */
  layer: "front" | "back";
};

/** Position of badge `index` out of `total` when the orbit has turned `angle` radians. */
export function orbitPosition(angle: number, index: number, total: number): OrbitPosition {
  const a = angle + (index * 2 * Math.PI) / total;
  const sin = Math.sin(a);
  const cos = Math.cos(a);
  const depth = (sin + 1) / 2;
  return {
    cos,
    sin,
    scale: 0.8 + 0.2 * depth,
    opacity: 0.75 + 0.25 * depth,
    tilt: cos * -6,
    layer: sin > -0.15 ? "front" : "back",
  };
}

/** The same position as CSS variables (rounded, identical on server and browser). */
export function orbitVariables(p: OrbitPosition): Record<string, string> {
  return {
    "--cos": p.cos.toFixed(4),
    "--sin": p.sin.toFixed(4),
    "--scale": p.scale.toFixed(3),
    "--opacity": p.opacity.toFixed(2),
    "--tilt": `${p.tilt.toFixed(1)}deg`,
    "--layer": `var(--orbit-layer-${p.layer})`,
  };
}
