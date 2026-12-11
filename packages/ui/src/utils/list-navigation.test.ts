import { describe, expect, it } from "vitest";

import { getListNavigationTarget, isListNavigationKey } from "./list-navigation.ts";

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
