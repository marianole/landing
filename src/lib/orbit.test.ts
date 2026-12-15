import { describe, expect, it } from "vitest";
import { orbitPosition, orbitVariables, turnDuration } from "./orbit";

describe("orbitPosition", () => {
  it("spreads the badges evenly around the turn", () => {
    const first = orbitPosition(0, 0, 4);
    const second = orbitPosition(0, 1, 4);
    expect(first.cos).toBeCloseTo(1);
    expect(second.sin).toBeCloseTo(1);
  });

  it("never leaves a badge invisible", () => {
    for (let angle = 0; angle < 2 * Math.PI; angle += 0.1) {
      for (let i = 0; i < 7; i++) {
        const p = orbitPosition(angle, i, 7);
        expect(p.opacity).toBeGreaterThanOrEqual(0.75);
        expect(p.scale).toBeGreaterThanOrEqual(0.8);
        expect(p.scale).toBeLessThanOrEqual(1);
      }
    }
  });

  it("puts the bottom badges in front and the top ones behind", () => {
    expect(orbitPosition(Math.PI / 2, 0, 1).layer).toBe("front");
    expect(orbitPosition(-Math.PI / 2, 0, 1).layer).toBe("back");
  });

  it("tilts like the design (cos times -6 degrees)", () => {
    expect(orbitPosition(0, 0, 1).tilt).toBeCloseTo(-6);
    expect(orbitPosition(Math.PI, 0, 1).tilt).toBeCloseTo(6);
  });

  it("comes back to the start after a full turn", () => {
    const start = orbitVariables(orbitPosition(0, 2, 7));
    const turned = orbitVariables(orbitPosition(2 * Math.PI, 2, 7));
    expect(turned).toEqual(start);
    expect(turnDuration).toBe(48000);
  });

  it("returns rounded CSS variables", () => {
    expect(orbitVariables(orbitPosition(0, 0, 1))).toEqual({
      "--cos": "1.0000",
      "--sin": "0.0000",
      "--scale": "0.900",
      "--opacity": "0.88",
      "--tilt": "-6.0deg",
      "--layer": "var(--orbit-layer-front)",
    });
  });
});
