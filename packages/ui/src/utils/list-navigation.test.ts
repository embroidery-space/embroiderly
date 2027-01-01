import { describe, expect, it } from "vitest";

import {
  getGridNavigationTarget,
  getListNavigationTarget,
  isGridNavigationKey,
  isListNavigationKey,
} from "./list-navigation.ts";

describe("isListNavigationKey", () => {
  it("accepts the arrows of the orientation and the jump keys", () => {
    expect(isListNavigationKey("ArrowDown")).toBe(true);
    expect(isListNavigationKey("ArrowUp")).toBe(true);
    expect(isListNavigationKey("Home")).toBe(true);
    expect(isListNavigationKey("End")).toBe(true);
    expect(isListNavigationKey("ArrowLeft", "horizontal")).toBe(true);
  });

  it("rejects the arrows of the other orientation and other keys", () => {
    expect(isListNavigationKey("ArrowLeft")).toBe(false);
    expect(isListNavigationKey("ArrowDown", "horizontal")).toBe(false);
    expect(isListNavigationKey("a")).toBe(false);
  });
});

describe("getListNavigationTarget", () => {
  const items = ["a", "b", "c"];

  it("moves to the next and previous item", () => {
    expect(getListNavigationTarget("ArrowDown", items, "a")).toBe("b");
    expect(getListNavigationTarget("ArrowUp", items, "c")).toBe("b");
  });

  it("wraps around when looping", () => {
    expect(getListNavigationTarget("ArrowDown", items, "c")).toBe("a");
    expect(getListNavigationTarget("ArrowUp", items, "a")).toBe("c");
  });

  it("stops at the ends when not looping", () => {
    expect(getListNavigationTarget("ArrowDown", items, "c", { loop: false })).toBe("c");
    expect(getListNavigationTarget("ArrowUp", items, "a", { loop: false })).toBe("a");
  });

  it("jumps to the first and last item", () => {
    expect(getListNavigationTarget("Home", items, "b")).toBe("a");
    expect(getListNavigationTarget("PageUp", items, "b")).toBe("a");
    expect(getListNavigationTarget("End", items, "b")).toBe("c");
    expect(getListNavigationTarget("PageDown", items, "b")).toBe("c");
  });

  it("starts from the first or last item without a current item", () => {
    expect(getListNavigationTarget("ArrowDown", items, undefined)).toBe("a");
    expect(getListNavigationTarget("ArrowUp", items, undefined)).toBe("c");
  });

  it("uses the arrows of the orientation", () => {
    expect(getListNavigationTarget("ArrowRight", items, "a", { orientation: "horizontal" })).toBe("b");
    expect(getListNavigationTarget("ArrowDown", items, "a", { orientation: "horizontal" })).toBeUndefined();
  });

  it("returns nothing for other keys and empty lists", () => {
    expect(getListNavigationTarget("x", items, "a")).toBeUndefined();
    expect(getListNavigationTarget("ArrowDown", [], undefined)).toBeUndefined();
  });
});

describe("isGridNavigationKey", () => {
  it("accepts the arrows of both orientations and the jump keys", () => {
    for (const key of ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown"]) {
      expect(isGridNavigationKey(key)).toBe(true);
    }
  });

  it("rejects other keys", () => {
    expect(isGridNavigationKey("a")).toBe(false);
    expect(isGridNavigationKey("Enter")).toBe(false);
  });
});

describe("getGridNavigationTarget", () => {
  // a b c
  // d e f
  // g
  const items = ["a", "b", "c", "d", "e", "f", "g"];
  const options = { columns: 3 };

  it("moves to the previous and next item across rows", () => {
    expect(getGridNavigationTarget("ArrowRight", items, "c", options)).toBe("d");
    expect(getGridNavigationTarget("ArrowLeft", items, "d", options)).toBe("c");
  });

  it("moves up and down in the same column", () => {
    expect(getGridNavigationTarget("ArrowDown", items, "b", options)).toBe("e");
    expect(getGridNavigationTarget("ArrowUp", items, "e", options)).toBe("b");
    expect(getGridNavigationTarget("ArrowDown", items, "d", options)).toBe("g");
  });

  it("stays at the edges", () => {
    expect(getGridNavigationTarget("ArrowUp", items, "b", options)).toBe("b");
    expect(getGridNavigationTarget("ArrowLeft", items, "a", options)).toBe("a");
    expect(getGridNavigationTarget("ArrowRight", items, "g", options)).toBe("g");
  });

  it("doesn't move down into a missing cell of the last row", () => {
    expect(getGridNavigationTarget("ArrowDown", items, "e", options)).toBe("e");
  });

  it("jumps to the first and last item", () => {
    expect(getGridNavigationTarget("Home", items, "e", options)).toBe("a");
    expect(getGridNavigationTarget("PageUp", items, "e", options)).toBe("a");
    expect(getGridNavigationTarget("End", items, "e", options)).toBe("g");
    expect(getGridNavigationTarget("PageDown", items, "e", options)).toBe("g");
  });

  it("starts from the first or last item without a current item", () => {
    expect(getGridNavigationTarget("ArrowDown", items, undefined, options)).toBe("a");
    expect(getGridNavigationTarget("ArrowRight", items, undefined, options)).toBe("a");
    expect(getGridNavigationTarget("ArrowUp", items, undefined, options)).toBe("g");
    expect(getGridNavigationTarget("ArrowLeft", items, undefined, options)).toBe("g");
  });

  it("returns nothing for other keys and empty grids", () => {
    expect(getGridNavigationTarget("x", items, "a", options)).toBeUndefined();
    expect(getGridNavigationTarget("ArrowDown", [], undefined, options)).toBeUndefined();
  });
});
