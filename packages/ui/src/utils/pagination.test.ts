import { describe, expect, it } from "vitest";

import { getPageRange } from "./pagination.ts";

function render(currentPage: number, pageCount: number) {
  return getPageRange(currentPage, pageCount).map((item) => (item.type === "page" ? item.value : "…"));
}

describe("getPageRange", () => {
  it("shows every page when they all fit", () => {
    expect(render(1, 1)).toEqual([1]);
    expect(render(3, 4)).toEqual([1, 2, 3, 4]);
    expect(render(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("adds ellipses next to the edge pages", () => {
    expect(render(1, 100)).toEqual([1, 2, 3, 4, 5, 6, 7, "…", 100]);
    expect(render(50, 100)).toEqual([1, "…", 48, 49, 50, 51, 52, "…", 100]);
    expect(render(100, 100)).toEqual([1, "…", 94, 95, 96, 97, 98, 99, 100]);
  });

  it("drops an ellipsis that would hide a single page", () => {
    expect(render(1, 8)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(render(5, 9)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });
});
