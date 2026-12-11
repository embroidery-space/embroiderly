import { describe, expect, it } from "vitest";

import { normalizeMenuItems } from "./menu.ts";

describe("normalizeMenuItems", () => {
  it("returns no groups for missing or empty items", () => {
    expect(normalizeMenuItems(undefined)).toEqual([]);
    expect(normalizeMenuItems([])).toEqual([]);
  });

  it("wraps a flat list in a single group", () => {
    expect(normalizeMenuItems([{ label: "Cut" }, { label: "Copy" }])).toEqual([[{ label: "Cut" }, { label: "Copy" }]]);
  });

  it("keeps groups as they are", () => {
    const groups = [[{ label: "Cut" }], [{ label: "Paste" }]];
    expect(normalizeMenuItems(groups)).toBe(groups);
  });
});
