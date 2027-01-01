import { describe, expect, it } from "vitest";

import { hexToHsv, hsvToHex, isValidHex, parseHex } from "./color.ts";
import type { HSV } from "./color.ts";

const COLORS: Array<[hex: string, hsv: HSV]> = [
  ["#000000", { h: 0, s: 0, v: 0 }],
  ["#FFFFFF", { h: 0, s: 0, v: 100 }],
  ["#808080", { h: 0, s: 0, v: 50 }],
  ["#FF0000", { h: 0, s: 100, v: 100 }],
  ["#00FF00", { h: 120, s: 100, v: 100 }],
  ["#0000FF", { h: 240, s: 100, v: 100 }],
  ["#406080", { h: 210, s: 50, v: 50 }],
];

describe("isValidHex", () => {
  it.each([["#FF0000"], ["FF0000"], ["#ff0000"], ["#aBc123"], ["#FFF"], ["fff"], ["#a1b"], ["#000000"], ["#000"]])(
    "accepts %s",
    (hex) => {
      expect(isValidHex(hex)).toBe(true);
    },
  );

  it.each([
    [""],
    ["#"],
    ["#F"],
    ["#FF"],
    ["#FFFF"],
    ["#FFFFF"],
    ["#FFFFFFF"],
    ["#FF000080"],
    ["#GGGGGG"],
    ["#12345Z"],
    ["##FFF"],
    ["FF#000"],
    ["#FF 000"],
    [" #FFF"],
    ["#FFF "],
    ["#FFF\n"],
    ["rgb(255, 0, 0)"],
    ["#ＦＦＦ"],
  ])("rejects %j", (hex) => {
    expect(isValidHex(hex)).toBe(false);
  });
});

describe("parseHex", () => {
  it.each([
    ["#FF0000", "FF0000"],
    ["00ff00", "00FF00"],
    ["#0f0", "00FF00"],
  ])("normalizes %j to %s", (hex, expected) => {
    expect(parseHex(hex)).toBe(expected);
  });

  it.each([[""], ["#"], ["#12"], ["#12345"], ["#GGGGGG"]])("returns nothing for %j", (hex) => {
    expect(parseHex(hex)).toBeUndefined();
  });
});

describe("hexToHsv", () => {
  it.each(COLORS)("converts %s", (hex, expected) => {
    expect(hexToHsv(hex)).toEqual(expected);
  });

  it("normalizes the hash prefix and the letter case", () => {
    const expected = hexToHsv("#1A2B3C");
    expect(hexToHsv("1A2B3C")).toEqual(expected);
    expect(hexToHsv("#1a2b3c")).toEqual(expected);
    expect(hexToHsv("1a2b3c")).toEqual(expected);
  });

  it("normalizes the 3-digit shorthand to the 6-digit form", () => {
    expect(hexToHsv("#F00")).toEqual(hexToHsv("#FF0000"));
    expect(hexToHsv("abc")).toEqual(hexToHsv("#AABBCC"));
    expect(hexToHsv("#000")).toEqual({ h: 0, s: 0, v: 0 });
  });

  it("returns whole numbers with hue in 0-360 and saturation and value in 0-100", () => {
    for (const hex of ["#123456", "#FEDCBA", "#7F7F80", "#010203", "#FFFFFE"]) {
      const { h, s, v } = hexToHsv(hex);
      for (const channel of [h, s, v]) expect(Number.isInteger(channel)).toBe(true);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThanOrEqual(360);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(100);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(100);
    }
  });
});

describe("hsvToHex", () => {
  it.each(COLORS)("converts the HSV of %s", (expected, hsv) => {
    expect(hsvToHex(hsv)).toBe(expected);
  });

  it("always returns an uppercase 6-digit color with the hash prefix", () => {
    for (const hsv of [
      { h: 0, s: 0, v: 0 },
      { h: 33, s: 66, v: 99 },
      { h: 300, s: 12, v: 34 },
    ]) {
      expect(hsvToHex(hsv)).toMatch(/^#[0-9A-F]{6}$/u);
    }
  });

  it("treats a hue of 360 as a full turn back to 0", () => {
    expect(hsvToHex({ h: 360, s: 100, v: 100 })).toBe(hsvToHex({ h: 0, s: 100, v: 100 }));
  });

  it("ignores the hue for colors without saturation", () => {
    expect(hsvToHex({ h: 0, s: 0, v: 50 })).toBe(hsvToHex({ h: 200, s: 0, v: 50 }));
  });

  it("ignores the hue and saturation for black", () => {
    expect(hsvToHex({ h: 123, s: 77, v: 0 })).toBe("#000000");
  });

  it("accepts fractional values, as produced by a draggable picker", () => {
    expect(hsvToHex({ h: 120.4, s: 50.4, v: 50.4 })).toMatch(/^#[0-9A-F]{6}$/u);
  });
});

describe("round trip", () => {
  it.each([["#000000"], ["#FFFFFF"], ["#808080"], ["#FF0000"], ["#00FF00"], ["#0000FF"], ["#FFFF00"], ["#00FFFF"]])(
    "is lossless for the pure color %s",
    (hex) => {
      expect(hsvToHex(hexToHsv(hex))).toBe(hex);
    },
  );

  it("normalizes shorthand and lowercase input", () => {
    expect(hsvToHex(hexToHsv("f00"))).toBe("#FF0000");
    expect(hsvToHex(hexToHsv("#0f0"))).toBe("#00FF00");
  });

  it.each([["#1A2B3C"], ["#C0FFEE"], ["#123456"], ["#FEDCBA"], ["#7F7F80"]])(
    "stays within HSV rounding error for %s",
    (hex) => {
      const result = hsvToHex(hexToHsv(hex));
      for (const index of [1, 3, 5]) {
        const original = Number.parseInt(hex.slice(index, index + 2), 16);
        const converted = Number.parseInt(result.slice(index, index + 2), 16);
        expect(Math.abs(original - converted)).toBeLessThanOrEqual(4);
      }
    },
  );
});
