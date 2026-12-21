import { describe, expect, it } from "vitest";

import { getNextSelection, getRange, isValueSelected, toggleValue } from "./selection.ts";

describe("isValueSelected", () => {
  it("compares values deeply", () => {
    expect(isValueSelected({ id: 1 }, { id: 1 })).toBe(true);
    expect(isValueSelected([{ id: 1 }, { id: 2 }], { id: 2 })).toBe(true);
    expect(isValueSelected([{ id: 1 }], { id: 2 })).toBe(false);
  });

  it("treats an empty selection as selecting nothing", () => {
    expect(isValueSelected(undefined, "a")).toBe(false);
    expect(isValueSelected(null, "a")).toBe(false);
  });
});

describe("toggleValue", () => {
  it("adds a missing value and removes a present one", () => {
    expect(toggleValue(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleValue(["a", "b"], "a")).toEqual(["b"]);
  });
});

describe("getRange", () => {
  const values = ["a", "b", "c", "d"];

  it("returns the values between the anchor and the target in either direction", () => {
    expect(getRange(values, "b", "d")).toEqual(["b", "c", "d"]);
    expect(getRange(values, "d", "b")).toEqual(["b", "c", "d"]);
    expect(getRange(values, "c", "c")).toEqual(["c"]);
  });

  it("returns the target alone without the anchor", () => {
    expect(getRange(values, "x", "b")).toEqual(["b"]);
  });

  it("returns nothing without the target", () => {
    expect(getRange(values, "a", "x")).toEqual([]);
  });
});

describe("getNextSelection", () => {
  describe("single", () => {
    it("selects the value", () => {
      expect(getNextSelection(undefined, "a")).toBe("a");
      expect(getNextSelection("a", "b")).toBe("b");
    });

    it("deselects the selected value in toggle mode", () => {
      expect(getNextSelection("a", "a")).toBeUndefined();
      expect(getNextSelection({ id: 1 }, { id: 1 })).toBeUndefined();
    });

    it("keeps the selected value in replace mode", () => {
      expect(getNextSelection("a", "a", { behavior: "replace" })).toBe("a");
    });
  });

  describe("multiple", () => {
    it("toggles the value in toggle mode", () => {
      expect(getNextSelection(["a"], "b", { multiple: true })).toEqual(["a", "b"]);
      expect(getNextSelection(["a", "b"], "a", { multiple: true })).toEqual(["b"]);
      expect(getNextSelection(undefined, "a", { multiple: true })).toEqual(["a"]);
    });

    it("replaces the selection in replace mode", () => {
      expect(getNextSelection(["a", "b"], "c", { multiple: true, behavior: "replace" })).toEqual(["c"]);
    });

    it("toggles the value with Ctrl/Cmd in replace mode", () => {
      const options = { multiple: true, behavior: "replace", toggle: true } as const;
      expect(getNextSelection(["a"], "b", options)).toEqual(["a", "b"]);
      expect(getNextSelection(["a", "b"], "a", options)).toEqual(["b"]);
    });

    it("selects the range with Shift in replace mode", () => {
      expect(getNextSelection(["a"], "c", { multiple: true, behavior: "replace", range: ["a", "b", "c"] })).toEqual([
        "a",
        "b",
        "c",
      ]);
    });
  });
});
