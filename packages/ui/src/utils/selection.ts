import { isEqual } from "es-toolkit";

/**
 * How a click selects options when several can be selected.
 * - `toggle`: a click adds or removes the option.
 * - `replace`: a click selects only the option; Ctrl toggles it and Shift selects a range.
 */
export type SelectionBehavior = "toggle" | "replace";

export interface SelectionOptions<T> {
  multiple?: boolean;
  behavior?: SelectionBehavior;
  /** Whether Ctrl is held. */
  toggle?: boolean;
  /** The values of a Shift range, which replace the selection. */
  range?: T[];
}

/** Whether the selection contains the value. */
export function isValueSelected<T>(selection: T | T[] | null | undefined, value: T) {
  if (selection === undefined || selection === null) return false;
  if (Array.isArray(selection)) return selection.some((selected) => isEqual(selected, value));
  return isEqual(selection, value);
}

/** Adds the value to the values, or removes it when they already contain it. */
export function toggleValue<T>(values: T[], value: T) {
  return isValueSelected(values, value) ? values.filter((selected) => !isEqual(selected, value)) : [...values, value];
}

/**
 * Returns the values from the anchor to the target, both included, in the order of `values`.
 * Without the anchor in `values`, the range is the target alone.
 */
export function getRange<T>(values: T[], anchor: T, target: T) {
  const anchorIndex = values.findIndex((value) => isEqual(value, anchor));
  const targetIndex = values.findIndex((value) => isEqual(value, target));
  if (targetIndex === -1) return [];
  if (anchorIndex === -1) return [values[targetIndex]!];

  const [start, end] = anchorIndex < targetIndex ? [anchorIndex, targetIndex] : [targetIndex, anchorIndex];
  return values.slice(start, end + 1);
}

/** Returns the selection after the user selects the value. */
export function getNextSelection<T>(
  selection: T | T[] | undefined,
  value: T,
  { multiple = false, behavior = "toggle", toggle = false, range }: SelectionOptions<T> = {},
): T | T[] | undefined {
  if (!multiple) {
    if (behavior === "toggle" && isValueSelected(selection, value)) return undefined;
    return value;
  }

  const values = Array.isArray(selection) ? selection : selection === undefined ? [] : [selection];
  if (behavior === "toggle") return toggleValue(values, value);
  if (range) return range;
  if (toggle) return toggleValue(values, value);
  return [value];
}
