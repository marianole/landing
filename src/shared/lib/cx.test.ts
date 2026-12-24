import { describe, expect, it } from "vitest";
import { cx } from "./cx";

describe("cx", () => {
  it("joins class names with spaces", () => {
    expect(cx("a", "b", "c")).toBe("a b c");
  });

  it("skips false, null, undefined and empty strings", () => {
    expect(cx("a", false, null, undefined, "", "b")).toBe("a b");
  });

  it("is an empty string when nothing is left", () => {
    expect(cx()).toBe("");
    expect(cx(false, undefined)).toBe("");
  });
});
