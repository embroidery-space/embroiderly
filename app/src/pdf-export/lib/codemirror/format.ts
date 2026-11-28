import { EditorSelection } from "@codemirror/state";
import { EditorView } from "@codemirror/view";

const TYPST_HEADING_RE = /^(={1,6})\s+/u;
const TYPST_LIST_RE = /^(\s*)(\d+\.|[+-])(\s+)/u;

export function toggleHeading(view: EditorView, level: number) {
  const heading = "=".repeat(level) + " ";

  const transaction = view.state.changeByRange((range) => {
    const line = view.state.doc.lineAt(range.from);

    const headingMatch = line.text.match(TYPST_HEADING_RE);
    if (headingMatch) {
      const existingHeading = headingMatch[0]!;
      if (existingHeading.length === level) {
        return {
          changes: [{ from: line.from, to: line.from + existingHeading.length, insert: "" }],
          range: EditorSelection.range(
            Math.max(line.from, range.from - existingHeading.length),
            Math.max(line.from, range.to - existingHeading.length),
          ),
        };
      }

      const diff = heading.length - existingHeading.length;
      return {
        changes: [{ from: line.from, to: line.from + existingHeading.length, insert: heading }],
        range: EditorSelection.range(range.from + diff, range.to + diff),
      };
    }

    return {
      changes: [{ from: line.from, to: line.from, insert: heading }],
      range: EditorSelection.range(range.from + heading.length, range.to + heading.length),
    };
  });

  view.dispatch(transaction);
  view.focus();
}

export function toggleFormatting(view: EditorView, left: string, right: string) {
  const transaction = view.state.changeByRange((range) => {
    let { from, to, empty: isCursor } = range;
    if (isCursor) {
      const word = view.state.wordAt(range.head);
      if (word) {
        from = word.from;
        to = word.to;
        isCursor = false;
      }
    }

    const doc = view.state.doc;

    const hasLeft = from >= left.length && doc.sliceString(from - left.length, from) === left;
    const hasRight = to <= doc.length - right.length && doc.sliceString(to, to + right.length) === right;
    if (hasLeft && hasRight) {
      return {
        changes: [
          { from: to, to: to + right.length, insert: "" },
          { from: from - left.length, to: from, insert: "" },
        ],
        range: isCursor
          ? EditorSelection.cursor(from - left.length)
          : EditorSelection.range(from - left.length, to - left.length),
      };
    }

    if (isCursor) {
      return {
        changes: [{ from, insert: left + right }],
        range: EditorSelection.cursor(from + left.length),
      };
    }

    return {
      changes: [
        { from, insert: left },
        { from: to, insert: right },
      ],
      range: EditorSelection.range(from + left.length, to + left.length),
    };
  });

  view.dispatch(transaction);
  view.focus();
}

export function toggleList(view: EditorView, marker: string) {
  const transaction = view.state.changeByRange((range) => {
    const line = view.state.doc.lineAt(range.from);

    const listMatch = line.text.match(TYPST_LIST_RE);
    if (listMatch) {
      const indent = listMatch[1]!;
      const existingMarker = listMatch[2]!;
      const spacing = listMatch[3]!;

      if (existingMarker === marker) {
        const removeLength = existingMarker.length + spacing.length;
        return {
          changes: [{ from: line.from + indent.length, to: line.from + indent.length + removeLength, insert: "" }],
          range: EditorSelection.range(
            Math.max(line.from, range.from - removeLength),
            Math.max(line.from, range.to - removeLength),
          ),
        };
      }

      const diff = marker.length - existingMarker.length;
      return {
        changes: [
          { from: line.from + indent.length, to: line.from + indent.length + existingMarker.length, insert: marker },
        ],
        range: EditorSelection.range(range.from + diff, range.to + diff),
      };
    }

    const indent = line.text.match(/^(\s*)/u)?.[1] ?? "";
    const insertPos = line.from + indent.length;
    const insertText = marker + " ";

    return {
      changes: [{ from: insertPos, to: insertPos, insert: insertText }],
      range: EditorSelection.range(range.from + insertText.length, range.to + insertText.length),
    };
  });

  view.dispatch(transaction);
  view.focus();
}

export function insertLink(view: EditorView, url: string, displayText?: string) {
  const transaction = view.state.changeByRange((range) => {
    const { from, to } = range;
    const insert = displayText ? `#link("${url}")[${displayText}]` : url;
    return {
      changes: [{ from, to, insert }],
      range: EditorSelection.cursor(from + insert.length),
    };
  });

  view.dispatch(transaction);
  view.focus();
}

export function insertImage(view: EditorView, fileName: string, alt?: string) {
  const transaction = view.state.changeByRange((range) => {
    const { from, to } = range;
    const insert = alt ? `#image("${fileName}", alt: "${alt}")` : `#image("${fileName}")`;
    return {
      changes: [{ from, to, insert }],
      range: EditorSelection.cursor(from + insert.length),
    };
  });

  view.dispatch(transaction);
  view.focus();
}

export function insertTable(view: EditorView, columns: string[], rows: number) {
  const headerCells = columns.map((column) => `[*${column}*]`).join(", ");
  const emptyRow = `  ${columns.map(() => "[]").join(", ")},\n`;

  const start = `#table(\n  columns: ${columns.length},\n  table.header(${headerCells}),\n`;
  const insert = start + emptyRow.repeat(rows) + ")";

  // Puts the cursors in the first empty cell.
  const cursorOffset = rows > 0 ? start.length + "  [".length : insert.length;

  const transaction = view.state.changeByRange((range) => {
    const { from, to } = range;
    return {
      changes: [{ from, to, insert }],
      range: EditorSelection.cursor(from + cursorOffset),
    };
  });

  view.dispatch(transaction);
  view.focus();
}

export function attachPatternOxs(view: EditorView) {
  const transaction = view.state.changeByRange((range) => {
    const { from, to } = range;
    const insert = `#pdf.attach("pattern.oxs")`;
    return {
      changes: [{ from, to, insert }],
      range: EditorSelection.cursor(from + insert.length),
    };
  });

  view.dispatch(transaction);
  view.focus();
}
