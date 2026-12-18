export interface NumberFormat {
  /** Formats a number for display. */
  format: (value: number) => string;
  /** Parses user input. Returns `NaN` when the text isn't a number. */
  parse: (text: string) => number;
}

export interface NumberBounds {
  min?: number | undefined;
  max?: number | undefined;
}

export interface DragOptions extends NumberBounds {
  step: number;
  /** The width of the dragged field in px. With both bounds, dragging across it covers the whole range. */
  width: number;
}

/**
 * Creates a locale-aware number formatter and parser on top of `Intl.NumberFormat`.
 *
 * `Intl.NumberFormat` can only format numbers, so the parsing reads the decimal and group separators of the locale from `formatToParts`.
 * Only the `decimal` and `percent` styles are supported, since the app uses no others.
 */
export function createNumberFormat(locale: string, options?: Intl.NumberFormatOptions): NumberFormat {
  const formatter = new Intl.NumberFormat(locale, options);
  const isPercent = options?.style === "percent";

  const parts = new Intl.NumberFormat(locale).formatToParts(-12345.6);
  const decimal = parts.find((part) => part.type === "decimal")?.value ?? ".";
  const group = parts.find((part) => part.type === "group")?.value;

  // The fraction digits are those of the displayed number, so a stored percent fraction needs two more.
  const fractionDigits = Math.min((formatter.resolvedOptions().maximumFractionDigits ?? 3) + (isPercent ? 2 : 0), 20);

  return {
    format: (value) => formatter.format(value),
    parse(text) {
      let normalized = text
        // Any space, as the group separator of some locales is a non-breaking one, which users type as a plain space.
        .replaceAll(/[\s‎‏؜]/gu, "")
        // The minus and the percent signs that users type or paste, whichever the locale uses.
        .replaceAll(/[−‒-―﹣－]/gu, "-")
        .replaceAll(/[%٪﹪％]/gu, "");

      if (group) normalized = normalized.replaceAll(group, "");
      if (decimal !== ".") normalized = normalized.replaceAll(decimal, ".");

      if (!/^-?(?:\d+\.?\d*|\.\d+)$/u.test(normalized)) return Number.NaN;

      const value = Number(normalized);
      return roundTo(isPercent ? value / 100 : value, fractionDigits);
    },
  };
}

function getDecimals(value: number): number {
  if (!Number.isFinite(value)) return 0;

  const [mantissa = "", exponent] = String(value).split("e");
  const fraction = mantissa.split(".")[1]?.length ?? 0;

  return Math.min(Math.max(fraction - Number(exponent ?? 0), 0), 20);
}

function roundTo(value: number, decimals: number): number {
  return Number(value.toFixed(decimals));
}

/** Limits a value to the bounds. */
export function clampToBounds(value: number, { min, max }: NumberBounds): number {
  let result = value;
  if (max !== undefined) result = Math.min(result, max);
  if (min !== undefined) result = Math.max(result, min);
  return result;
}

/**
 * Moves a value by one `step` in the given direction.
 * The result is rounded to the precision of the step and the value, so that `0.1 + 0.2` stays `0.3`, and clamped to the bounds.
 */
export function stepValue(
  value: number | null | undefined,
  step: number,
  direction: 1 | -1,
  bounds: NumberBounds = {},
): number {
  const base = value ?? 0;
  const decimals = Math.max(getDecimals(step), getDecimals(base));
  return clampToBounds(roundTo(base + direction * step, decimals), bounds);
}

/**
 * Computes the value of a field dragged horizontally by `dx` px from `start`.
 *
 * With both bounds, dragging across the width of the field covers the whole range. Otherwise a quarter of the step per px.
 * The value is derived from the start, not accumulated, so the result doesn't drift.
 */
export function dragValue(start: number | null | undefined, dx: number, options: DragOptions): number {
  const { min, max, step, width } = options;

  const hasRange = min !== undefined && max !== undefined && Number.isFinite(min) && Number.isFinite(max) && width > 0;
  const rate = hasRange ? (max - min) / width : step / 4;

  const value = (start ?? 0) + dx * rate;
  return clampToBounds(roundTo(value, getDecimals(step)), options);
}
