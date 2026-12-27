import { describe, expect, it } from "vitest";

import { splitSize, stepSize } from "./splitter.ts";

const side = { minSize: 200, collapsedSize: 40 };
const fill = { minSize: 100 };

describe("splitSize", () => {
  it("gives the rest of the total to the second panel", () => {
    expect(splitSize(300, 1000, side, fill)).toEqual([
      { size: 300, collapsed: false },
      { size: 700, collapsed: false },
    ]);
  });

  it("collapses a panel past the halfway point", () => {
    expect(splitSize(120, 1000, side, fill)?.[0]).toEqual({ size: 200, collapsed: false });
    expect(splitSize(119, 1000, side, fill)).toEqual([
      { size: 40, collapsed: true },
      { size: 960, collapsed: false },
    ]);
    expect(splitSize(950, 1000, fill, side)).toEqual([
      { size: 960, collapsed: false },
      { size: 40, collapsed: true },
    ]);
  });

  it("keeps the minimum size of both panels", () => {
    expect(splitSize(-50, 1000, fill, side)?.[0].size).toBe(100);
    expect(splitSize(2000, 1000, side, fill)).toEqual([
      { size: 900, collapsed: false },
      { size: 100, collapsed: false },
    ]);
  });

  it("reports the collapsed state for fractional sizes at any total", () => {
    for (let total = 800; total <= 2560; total += 0.7) {
      const sizes = splitSize(0, total, { minSize: 217.2, collapsedSize: 40.725 }, fill);
      expect(sizes?.[0]).toEqual({ size: 40.725, collapsed: true });
    }
  });

  it("returns nothing when the panels don't fit", () => {
    expect(splitSize(150, 250, { minSize: 200 }, fill)).toBeUndefined();
  });
});

describe("stepSize", () => {
  it("changes the size by the step", () => {
    expect(stepSize(300, 16, side)).toBe(316);
    expect(stepSize(300, -16, side)).toBe(284);
  });

  it("stops at the minimum size before collapsing", () => {
    expect(stepSize(210, -16, side)).toBe(200);
    expect(stepSize(200.02, -16, side)).toBe(40);
    expect(stepSize(100, -16, fill)).toBe(100);
  });

  it("expands a collapsed panel to the minimum size", () => {
    expect(stepSize(40, 16, side)).toBe(200);
    expect(stepSize(40, -16, side)).toBe(40);
  });
});
