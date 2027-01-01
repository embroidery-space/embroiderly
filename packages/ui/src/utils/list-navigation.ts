import { clamp } from "es-toolkit";

export type ListOrientation = "vertical" | "horizontal";

export interface ListNavigationOptions {
  orientation?: ListOrientation;
  loop?: boolean;
}

const KEYS = {
  vertical: { prev: "ArrowUp", next: "ArrowDown" },
  horizontal: { prev: "ArrowLeft", next: "ArrowRight" },
} as const;

/** Whether the key moves through a list with the given orientation. */
export function isListNavigationKey(key: string, orientation: ListOrientation = "vertical") {
  const { prev, next } = KEYS[orientation];
  return [prev, next, "Home", "End", "PageUp", "PageDown"].includes(key);
}

/**
 * Returns the item that a navigation key moves to, or `undefined` when the key doesn't move.
 *
 * The arrow keys of the orientation move to the previous or next item.
 * `Home`/`PageUp` and `End`/`PageDown` move to the first and last item.
 * Without a current item, the next key moves to the first item and the previous key to the last one.
 */
export function getListNavigationTarget<T>(
  key: string,
  items: T[],
  current: T | undefined,
  { orientation = "vertical", loop = true }: ListNavigationOptions = {},
): T | undefined {
  if (!items.length) return undefined;

  const { prev, next } = KEYS[orientation];
  if (key === "Home" || key === "PageUp") return items[0];
  if (key === "End" || key === "PageDown") return items.at(-1);
  if (key !== prev && key !== next) return undefined;

  const index = current === undefined ? -1 : items.indexOf(current);
  if (index === -1) return key === next ? items[0] : items.at(-1);

  const step = key === next ? 1 : -1;
  const target = index + step;
  if (loop) return items[(target + items.length) % items.length];
  return items[clamp(target, 0, items.length - 1)];
}

export interface GridNavigationOptions {
  /** The number of columns. */
  columns: number;
}

/** Whether the key moves through a grid of items. */
export function isGridNavigationKey(key: string) {
  return isListNavigationKey(key, "vertical") || isListNavigationKey(key, "horizontal");
}

/**
 * Returns the item that a navigation key moves to in a grid, or `undefined` when the key isn't a grid navigation key.
 *
 * The items are laid out row by row in `columns` columns.
 * `ArrowLeft` and `ArrowRight` move to the previous or next item, across rows.
 * `ArrowUp` and `ArrowDown` move to the item in the same column of the previous or next row.
 * `Home`/`PageUp` and `End`/`PageDown` move to the first and last item.
 * At an edge, and below a column that the last row doesn't fill, the key returns the current item.
 */
export function getGridNavigationTarget<T>(
  key: string,
  items: T[],
  current: T | undefined,
  { columns }: GridNavigationOptions,
): T | undefined {
  if (key === "ArrowLeft" || key === "ArrowRight") {
    return getListNavigationTarget(key, items, current, { orientation: "horizontal", loop: false });
  }
  if (key !== "ArrowUp" && key !== "ArrowDown") {
    return getListNavigationTarget(key, items, current, { loop: false });
  }
  if (!items.length) return undefined;

  const index = current === undefined ? -1 : items.indexOf(current);
  if (index === -1) return key === "ArrowDown" ? items[0] : items.at(-1);

  const target = index + (key === "ArrowDown" ? columns : -columns);
  return target >= 0 && target < items.length ? items[target] : current;
}
