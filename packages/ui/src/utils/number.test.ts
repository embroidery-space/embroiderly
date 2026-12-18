import { describe, expect, test } from "vitest";

import { createNumberFormat, dragValue, stepValue } from "./number.ts";

describe("createNumberFormat", () => {
  describe("format", () => {
    test("formats like Intl.NumberFormat", () => {
      const options = { style: "percent", maximumFractionDigits: 1 } as const;
      expect(createNumberFormat("uk", options).format(0.123)).toBe(new Intl.NumberFormat("uk", options).format(0.123));
    });
  });

  describe("parse in en", () => {
    const { parse } = createNumberFormat("en");

    test.each([
      ["42", 42],
      ["0.5", 0.5],
      [".5", 0.5],
      ["5.", 5],
      ["1,234.5", 1234.5],
      ["-7", -7],
      ["−7", -7],
      ["  8  ", 8],
    ])("parses %j as %d", (text, expected) => {
      expect(parse(text)).toBe(expected);
    });

    test.each(["", "-", ".", "abc", "1.2.3", "12a", "--1"])("returns NaN for %j", (text) => {
      expect(parse(text)).toBeNaN();
    });

    test("rounds to the maximum fraction digits", () => {
      expect(createNumberFormat("en", { maximumFractionDigits: 1 }).parse("1.26")).toBe(1.3);
      expect(createNumberFormat("en", { maximumFractionDigits: 0 }).parse("2.5")).toBe(3);
    });
  });

  describe("parse in uk", () => {
    const { parse } = createNumberFormat("uk");

    test("reads the comma as the decimal separator", () => {
      expect(parse("0,5")).toBe(0.5);
    });

    test.each(["1 000", "1 000", "1 000"])("ignores any space as the group separator: %j", (text) => {
      expect(parse(text)).toBe(1000);
    });
  });

  describe("parse percent", () => {
    test("reads `50 %` in uk with an ASCII space and with a non-breaking space", () => {
      const { parse } = createNumberFormat("uk", { style: "percent" });
      expect(parse("50 %")).toBe(0.5);
      expect(parse("50 %")).toBe(0.5);
      expect(parse("50%")).toBe(0.5);
    });

    test("treats a number without the percent sign as a percent", () => {
      expect(createNumberFormat("en", { style: "percent" }).parse("50")).toBe(0.5);
    });

    test("rounds the stored fraction two digits deeper than the displayed percent", () => {
      const { parse } = createNumberFormat("uk", { style: "percent", maximumFractionDigits: 1 });
      expect(parse("12,3 %")).toBe(0.123);
      expect(parse("12,34 %")).toBe(0.123);
    });

    test("rounds a percent without fraction digits to whole percents", () => {
      expect(createNumberFormat("en", { style: "percent" }).parse("12.6%")).toBe(0.13);
    });

    test("round-trips what it formats", () => {
      const format = createNumberFormat("uk", { style: "percent", maximumFractionDigits: 1 });
      expect(format.parse(format.format(0.456))).toBe(0.456);
    });
  });
});

describe("stepValue", () => {
  test("steps up and down", () => {
    expect(stepValue(5, 1, 1)).toBe(6);
    expect(stepValue(5, 1, -1)).toBe(4);
  });

  test("keeps the precision of the step", () => {
    expect(stepValue(0.1, 0.2, 1)).toBe(0.3);
    expect(stepValue(0.123, 0.001, 1)).toBe(0.124);
  });

  test("clamps to the bounds", () => {
    expect(stepValue(9.5, 1, 1, { max: 10 })).toBe(10);
    expect(stepValue(0.5, 1, -1, { min: 0 })).toBe(0);
  });

  test("starts from zero when the value is empty", () => {
    expect(stepValue(null, 1, 1)).toBe(1);
    expect(stepValue(undefined, 10, -1)).toBe(-10);
    expect(stepValue(null, 1, -1, { min: 1 })).toBe(1);
  });
});

describe("dragValue", () => {
  test("covers the whole range across the width when both bounds are set", () => {
    const options = { min: 0, max: 100, step: 1, width: 200 };
    expect(dragValue(0, 200, options)).toBe(100);
    expect(dragValue(50, 20, options)).toBe(60);
    expect(dragValue(50, -20, options)).toBe(40);
  });

  test("scales with the width of the field", () => {
    const options = { min: 0, max: 100, step: 1 };
    expect(dragValue(0, 50, { ...options, width: 100 })).toBe(50);
    expect(dragValue(0, 50, { ...options, width: 400 })).toBe(13);
  });

  test("moves a quarter of the step per px without bounds", () => {
    expect(dragValue(10, 8, { step: 1, width: 200 })).toBe(12);
    expect(dragValue(10, 8, { min: 0, step: 1, width: 200 })).toBe(12);
  });

  test("clamps to the bounds", () => {
    expect(dragValue(95, 100, { min: 0, max: 100, step: 1, width: 200 })).toBe(100);
    expect(dragValue(5, -100, { min: 0, max: 100, step: 1, width: 200 })).toBe(0);
  });

  test("rounds to the precision of the step", () => {
    expect(dragValue(0.5, 7, { min: 0, max: 1, step: 0.001, width: 200 })).toBe(0.535);
    expect(dragValue(0, 3, { min: 0, max: 100, step: 10, width: 200 })).toBe(2);
  });

  test("is derived from the start, so the same distance gives the same value", () => {
    const options = { min: 0, max: 1, step: 0.001, width: 200 };
    expect(dragValue(0.2, 37, options)).toBe(dragValue(0.2, 37, options));
    expect(dragValue(0.2, 0, options)).toBe(0.2);
  });

  test("starts from zero when the value is empty", () => {
    expect(dragValue(null, 8, { step: 1, width: 200 })).toBe(2);
  });
});
