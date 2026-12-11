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
  return items[Math.min(Math.max(target, 0), items.length - 1)];
}
