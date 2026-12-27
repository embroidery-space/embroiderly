export interface PanelBounds {
  minSize: number;
  collapsedSize?: number | undefined;
}

export interface PanelSize {
  size: number;
  collapsed: boolean;
}

/** Fits the size to the bounds. A collapsible panel collapses halfway between its minimum and collapsed sizes. */
function fitSize(size: number, { minSize, collapsedSize }: PanelBounds): PanelSize {
  if (size >= minSize) return { size, collapsed: false };
  if (collapsedSize !== undefined && size < (collapsedSize + minSize) / 2) {
    return { size: collapsedSize, collapsed: true };
  }
  return { size: minSize, collapsed: false };
}

/**
 * Splits the total size between two adjacent panels.
 *
 * @param target - The requested size of the first panel.
 * @param total - The current size of both panels together.
 * @param first - The bounds of the first panel.
 * @param second - The bounds of the second panel.
 * @returns The sizes of both panels, or `undefined` if the total has no room for them.
 */
export function splitSize(
  target: number,
  total: number,
  first: PanelBounds,
  second: PanelBounds,
): [PanelSize, PanelSize] | undefined {
  const firstSize = fitSize(target, first);
  const secondSize = fitSize(total - firstSize.size, second);
  if (secondSize.size === total - firstSize.size) return [firstSize, secondSize];

  const remaining = total - secondSize.size;
  const adjustedSize = fitSize(remaining, first);
  return adjustedSize.size === remaining ? [adjustedSize, secondSize] : undefined;
}

/** Changes the size by a keyboard step. The step stops at the minimum size, and the next one collapses the panel. */
export function stepSize(size: number, step: number, { minSize, collapsedSize }: PanelBounds) {
  const next = size + step;
  if (next >= minSize) return next;
  if (step > 0) return minSize;

  // The size is measured in the DOM, so it can differ from the minimum by a fraction of a pixel.
  const isAtMinSize = size - minSize < 1;
  return isAtMinSize ? (collapsedSize ?? minSize) : minSize;
}
