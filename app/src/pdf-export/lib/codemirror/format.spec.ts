import { EditorSelection, EditorState } from "@codemirror/state";
import type { TransactionSpec } from "@codemirror/state";
import type { EditorView } from "@codemirror/view";
import { describe, expect, test, vi } from "vitest";

import {
  attachPatternOxs,
  insertImage,
  insertLink,
  insertTable,
  toggleFormatting,
  toggleHeading,
  toggleList,
} from "./format.ts";

type Action = (view: EditorView) => void;

interface Result {
  doc: string;
  from: number;
  to: number;
}

function parse(template: string) {
  const parts = template.split("|");
  if (parts.length !== 2 && parts.length !== 3) {
    throw new Error(`Template must contain one or two "|": ${JSON.stringify(template)}`);
  }

  const from = parts[0]!.length;
  const to = parts.length === 3 ? from + parts[1]!.length : from;
  return { doc: parts.join(""), from, to };
}

function stringify({ doc, from, to }: Result) {
  if (from === to) return `${doc.slice(0, from)}|${doc.slice(from)}`;
  return `${doc.slice(0, from)}|${doc.slice(from, to)}|${doc.slice(to)}`;
}

/** Runs the action on a fake view and checks the invariants that hold for every util. */
function exec(doc: string, from: number, to: number, action: Action): Result {
  let state = EditorState.create({ doc, selection: EditorSelection.single(from, to) });

  const dispatch = vi.fn((spec: TransactionSpec) => {
    state = state.update(spec).state;
  });
  const focus = vi.fn();

  const view = {
    get state() {
      return state;
    },
    dispatch,
    focus,
  } as unknown as EditorView;

  action(view);

  expect(dispatch).toHaveBeenCalledTimes(1);
  expect(focus).toHaveBeenCalledTimes(1);

  const { main } = state.selection;
  expect(main.from).toBeGreaterThanOrEqual(0);
  expect(main.to).toBeLessThanOrEqual(state.doc.length);

  return { doc: state.doc.toString(), from: main.from, to: main.to };
}

function run(template: string, action: Action) {
  const { doc, from, to } = parse(template);
  return stringify(exec(doc, from, to, action));
}

/** Like `run`, but only checks the doc and that the selection ends up within `[min, max]`. */
function expectSelectionIn(template: string, action: Action, expectedDoc: string, min: number, max: number) {
  const { doc, from, to } = parse(template);
  const result = exec(doc, from, to, action);
  expect(result.doc).toBe(expectedDoc);
  expect(result.from).toBeGreaterThanOrEqual(min);
  expect(result.to).toBeLessThanOrEqual(max);
}

describe("toggleHeading", () => {
  const heading =
    (level: number): Action =>
    (view) =>
      toggleHeading(view, level);

  test.each([
    ["|x", "= |x", 1],
    ["x|", "= x|", 1],
    ["foo| bar", "= foo| bar", 1],
    ["|", "= |", 1],
    ["|x", "====== |x", 6],
    ["|foo bar|", "== |foo bar|", 2],
    ["a\n|b", "a\n= |b", 1],
    ["a|\nb", "= a|\nb", 1],
    ["|=x", "= |=x", 1],
    ["|======= x", "= |======= x", 1],
    ["|x = y", "= |x = y", 1],
  ])("adds a heading: %j -> %j", (input, expected, level) => {
    expect(run(input, heading(level))).toBe(expected);
  });

  test("only touches the first line of a multi-line selection", () => {
    expect(run("|a\nb|", heading(1))).toBe("= |a\nb|");
  });

  test.each([
    ["= x|", "=== x|", 3],
    ["= |x", "=== |x", 3],
    ["== x|", "= x|", 1],
    ["== |x", "= |x", 1],
    ["==  x|", "= x|", 1],
    ["a\n== |x", "a\n= |x", 1],
  ])("changes the level: %j -> %j", (input, expected, level) => {
    expect(run(input, heading(level))).toBe(expected);
  });

  test.each([
    ["= x|", "x|", 1],
    ["= |x", "|x", 1],
    ["== x|", "x|", 2],
    ["====== x|", "x|", 6],
    ["=  x|", "x|", 1],
    ["a\n== |x", "a\n|x", 2],
    ["|= x|", "|x|", 1],
  ])("removes the heading when the same level is toggled: %j -> %j", (input, expected, level) => {
    expect(run(input, heading(level))).toBe(expected);
  });

  test.each([
    ["=|= x", "= x", 0, 2, 1],
    ["==|= x", "= x", 0, 2, 1],
    ["|== x", "= x", 0, 2, 1],
    ["|=== x", "= x", 0, 2, 1],
    ["=|== x", "= x", 0, 2, 1],
    ["a\n=|= x", "a\n= x", 2, 4, 1],
    ["a\n|== x", "a\n= x", 2, 4, 1],
    ["a\n=|== x", "a\n= x", 2, 4, 1],
    ["a\n|=== x", "a\n== x", 2, 5, 2],
  ])("keeps the cursor within the new marker when it shrinks: %j -> %j", (input, expectedDoc, min, max, level) => {
    expectSelectionIn(input, heading(level), expectedDoc, min, max);
  });
});

describe("toggleFormatting", () => {
  const format =
    (left: string, right: string): Action =>
    (view) =>
      toggleFormatting(view, left, right);

  describe.each([
    ["*", "*"],
    ["_", "_"],
    ["#underline[", "]"],
  ])("%s ... %s", (left, right) => {
    const toggle = format(left, right);

    test("wraps the word under the cursor and selects it", () => {
      expect(run("f|oo bar", toggle)).toBe(`${left}|foo|${right} bar`);
    });

    test("wraps the word at the doc start", () => {
      expect(run("|foo bar", toggle)).toBe(`${left}|foo|${right} bar`);
    });

    test("wraps the word at the doc end", () => {
      expect(run("foo bar|", toggle)).toBe(`foo ${left}|bar|${right}`);
    });

    test("wraps a selection", () => {
      expect(run("|foo bar|", toggle)).toBe(`${left}|foo bar|${right}`);
    });

    test("wraps a selection that spans lines", () => {
      expect(run("|a\nb|", toggle)).toBe(`${left}|a\nb|${right}`);
    });

    test("unwraps a selection that sits between the delimiters", () => {
      expect(run(`${left}|foo bar|${right}`, toggle)).toBe("|foo bar|");
    });

    test("inserts an empty pair when there is no word", () => {
      expect(run("|", toggle)).toBe(`${left}|${right}`);
      expect(run("a | b", toggle)).toBe(`a ${left}|${right} b`);
    });
  });

  // `_` is a word character, so an empty `__` pair and `_foo_` are picked up as words and get wrapped again.
  describe.each([
    ["*", "*"],
    ["#underline[", "]"],
  ])("%s ... %s with the cursor", (left, right) => {
    const toggle = format(left, right);

    test("unwraps an empty pair", () => {
      expect(run(`${left}|${right}`, toggle)).toBe("|");
    });

    test("unwraps when the cursor is inside a wrapped word", () => {
      expect(run(`${left}f|oo${right}`, toggle)).toBe("|foo|");
    });
  });

  test.each([
    ["foo| bar", "*|foo|* bar"],
    ["foo |bar", "foo *|bar|*"],
    ["вишив|ка хрестиком", "*|вишивка|* хрестиком"],
    ["caf|é au lait", "*|café|* au lait"],
    ["ab|12 cd", "*|ab12|* cd"],
    ["🧵|x", "🧵*|x|*"],
    ["sn|ake_case", "*|snake_case|*"],
    ["d|on't", "*|don|*'t"],
    ["cross-sti|tch", "cross-*|stitch|*"],
  ])("word boundaries: %j -> %j", (input, expected) => {
    expect(run(input, format("*", "*"))).toBe(expected);
  });

  test("wraps a word that is already italic", () => {
    expect(run("_f|oo_", format("*", "*"))).toBe("*|_foo_|*");
  });

  test("adds italic inside bold", () => {
    expect(run("*f|oo*", format("_", "_"))).toBe("*_|foo|_*");
  });

  test("peels a single layer when delimiters are doubled", () => {
    expect(run("**|**", format("*", "*"))).toBe("*|*");
  });

  test("wraps again when the selection includes the markers", () => {
    expect(run("|*foo*|", format("*", "*"))).toBe("*|*foo*|*");
    expect(run("|#underline[foo]|", format("#underline[", "]"))).toBe("#underline[|#underline[foo]|]");
  });

  test("wraps `_foo` as the word when the cursor is in `_foo bar_`", () => {
    expect(run("_f|oo bar_", format("_", "_"))).toBe("_|_foo|_ bar_");
  });

  test("wraps only the selected word in `_foo bar_`", () => {
    expect(run("_|foo| bar_", format("_", "_"))).toBe("__|foo|_ bar_");
  });

  test("unwraps `_foo bar_` only when the whole content is selected", () => {
    expect(run("_|foo bar|_", format("_", "_"))).toBe("|foo bar|");
  });

  test("wraps the whole `_foo_` word when the cursor is inside it", () => {
    expect(run("_f|oo_", format("_", "_"))).toBe("_|_foo_|_");
  });
});

describe("toggleList", () => {
  const list =
    (marker: string): Action =>
    (view) =>
      toggleList(view, marker);

  test.each([
    ["|x", "- |x", "-"],
    ["|x", "1. |x", "1."],
    ["x|", "- x|", "-"],
    ["|", "- |", "-"],
    ["  |x", "  - |x", "-"],
    ["\t|x", "\t- |x", "-"],
    ["  |", "  - |", "-"],
    ["|= H", "- |= H", "-"],
    ["|-x", "- |-x", "-"],
    ["|1.5 cm", "- |1.5 cm", "-"],
    ["a\n|b", "a\n- |b", "-"],
    ["a|\nb", "- a|\nb", "-"],
    ["|x|", "- |x|", "-"],
  ])("adds a marker: %j -> %j", (input, expected, marker) => {
    expect(run(input, list(marker))).toBe(expected);
  });

  test("only touches the first line of a multi-line selection", () => {
    expect(run("|a\nb|", list("-"))).toBe("- |a\nb|");
  });

  test.each([
    ["- |x", "|x", "-"],
    ["- x|", "x|", "-"],
    ["-  |x", "|x", "-"],
    ["- |", "|", "-"],
    ["1. |x", "|x", "1."],
    ["a\n- |x", "a\n|x", "-"],
    ["|- x|", "|x|", "-"],
    ["|  - x", "|  x", "-"],
    ["  - |x", "  |x", "-"],
    ["  - x|", "  x|", "-"],
  ])("removes the marker when the same one is toggled: %j -> %j", (input, expected, marker) => {
    expect(run(input, list(marker))).toBe(expected);
  });

  test.each([
    ["- |x", "1. |x", "1."],
    ["+ |x", "1. |x", "1."],
    ["2. |x", "1. |x", "1."],
    ["1. x|", "- x|", "-"],
    ["1. |x", "- |x", "-"],
    ["10. |x", "- |x", "-"],
    ["a\n1. |x", "a\n- |x", "-"],
    ["  1. |x", "  - |x", "-"],
  ])("swaps the marker: %j -> %j", (input, expected, marker) => {
    expect(run(input, list(marker))).toBe(expected);
  });

  test.each([
    ["|- x", "1. x", 0, 3, "1."],
    ["|1. x", "- x", 0, 1, "-"],
    ["|10. x", "- x", 0, 1, "-"],
    ["1|0. x", "- x", 0, 1, "-"],
    ["|2024. r", "- r", 0, 1, "-"],
    ["a\n|1. x", "a\n- x", 2, 3, "-"],
    ["a\n1|0. x", "a\n- x", 2, 3, "-"],
  ])("keeps the cursor within the new marker when swapping: %j -> %j", (input, expectedDoc, min, max, marker) => {
    expectSelectionIn(input, list(marker), expectedDoc, min, max);
  });

  test.each([
    [" | - x", "  x", 1, 1, "-"],
    ["  |- x", "  x", 2, 2, "-"],
    ["  -| x", "  x", 2, 2, "-"],
    ["a\n  |- x", "a\n  x", 4, 4, "-"],
    ["a\n  -| x", "a\n  x", 4, 4, "-"],
  ])("maps the cursor when removing a marker on an indented line: %j -> %j", (input, expectedDoc, min, max, marker) => {
    expectSelectionIn(input, list(marker), expectedDoc, min, max);
  });
});

describe("insertLink", () => {
  test("inserts a link with display text", () => {
    expect(run("|", (view) => insertLink(view, "https://a.b", "text"))).toBe('#link("https://a.b")[text]|');
  });

  test("inserts the bare url without display text", () => {
    expect(run("|", (view) => insertLink(view, "https://a.b"))).toBe("https://a.b|");
  });

  test("treats empty display text as missing", () => {
    expect(run("|", (view) => insertLink(view, "https://a.b", ""))).toBe("https://a.b|");
  });

  test("does nothing visible for an empty url", () => {
    expect(run("a| b", (view) => insertLink(view, ""))).toBe("a| b");
  });

  test("inserts at the cursor", () => {
    expect(run("foo| bar", (view) => insertLink(view, "u", "t"))).toBe('foo#link("u")[t]| bar');
  });

  test("replaces the selection", () => {
    expect(run("|foo| bar", (view) => insertLink(view, "u", "t"))).toBe('#link("u")[t]| bar');
  });

  test("keeps non-ASCII text", () => {
    expect(run("|", (view) => insertLink(view, "https://а.укр", "вишивка"))).toBe('#link("https://а.укр")[вишивка]|');
  });
});

describe("insertImage", () => {
  test("inserts an image", () => {
    expect(run("|", (view) => insertImage(view, "image.png"))).toBe('#image("image.png")|');
  });

  test("inserts an image with alt text", () => {
    expect(run("|", (view) => insertImage(view, "image.png", "A cat"))).toBe('#image("image.png", alt: "A cat")|');
  });

  test("treats empty alt text as missing", () => {
    expect(run("|", (view) => insertImage(view, "image.png", ""))).toBe('#image("image.png")|');
  });

  test("keeps spaces in file names", () => {
    expect(run("|", (view) => insertImage(view, "my image.png"))).toBe('#image("my image.png")|');
  });

  test("replaces the selection", () => {
    expect(run("a |b| c", (view) => insertImage(view, "i.png"))).toBe('a #image("i.png")| c');
  });
});

describe("insertTable", () => {
  test("inserts a table with a header and empty rows, and puts the cursor into the first cell", () => {
    expect(run("|", (view) => insertTable(view, ["A", "B"], 2))).toBe(
      "#table(\n  columns: 2,\n  table.header([*A*], [*B*]),\n  [|], [],\n  [], [],\n)",
    );
  });

  test("inserts only the header when there are no rows and puts the cursor after the table", () => {
    expect(run("|", (view) => insertTable(view, ["A"], 0))).toBe("#table(\n  columns: 1,\n  table.header([*A*]),\n)|");
  });

  test("supports a single column", () => {
    expect(run("|", (view) => insertTable(view, ["Only"], 1))).toBe(
      "#table(\n  columns: 1,\n  table.header([*Only*]),\n  [|],\n)",
    );
  });

  test("keeps non-ASCII column names", () => {
    expect(run("|", (view) => insertTable(view, ["Колір"], 0))).toBe(
      "#table(\n  columns: 1,\n  table.header([*Колір*]),\n)|",
    );
  });

  test("replaces the selection", () => {
    expect(run("ab |cd| ef", (view) => insertTable(view, ["A"], 0))).toBe(
      "ab #table(\n  columns: 1,\n  table.header([*A*]),\n)| ef",
    );
  });
});

describe("attachPatternOxs", () => {
  test("inserts the attach call", () => {
    expect(run("|", attachPatternOxs)).toBe('#pdf.attach("pattern.oxs")|');
  });

  test("inserts at the cursor", () => {
    expect(run("a| b", attachPatternOxs)).toBe('a#pdf.attach("pattern.oxs")| b');
  });

  test("replaces the selection", () => {
    expect(run("|abc|", attachPatternOxs)).toBe('#pdf.attach("pattern.oxs")|');
  });
});
