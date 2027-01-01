import { clamp, isEqual } from "es-toolkit";
import { computed, ref, toValue, watch } from "vue";
import type { MaybeRefOrGetter, Ref } from "vue";

import { createNumberFormat, stepValue } from "../utils/number.ts";

import { useLocale } from "./useLocale.ts";

export interface UseNumberFieldOptions {
  min?: number;
  max?: number;
  step: number;
  formatOptions?: Intl.NumberFormatOptions;
}

/**
 * Keeps the text of a number field in sync with its value.
 *
 * The user's text becomes the value only when it is committed, and the value is always shown formatted for the locale.
 *
 * @param modelValue - The value of the field.
 * @param options - The bounds, the step and the format of the value.
 * @param onChange - Called when the value is changed by the user.
 */
export function useNumberField(
  modelValue: Ref<number | null | undefined>,
  options: MaybeRefOrGetter<UseNumberFieldOptions>,
  onChange: () => void,
) {
  const locale = useLocale();

  // A parent that passes the options inline creates a new object on every render, and an equal one must not reset the text.
  const formatOptions = computed<Intl.NumberFormatOptions | undefined>((previous) => {
    const next = toValue(options).formatOptions;
    return isEqual(previous, next) ? previous : next;
  });
  const numberFormat = computed(() => createNumberFormat(locale.value.code, formatOptions.value));

  const text = ref("");

  function syncText() {
    text.value = typeof modelValue.value === "number" ? numberFormat.value.format(modelValue.value) : "";
  }

  function setValue(value: number | null) {
    if (value !== modelValue.value) {
      modelValue.value = value;
      onChange();
    }

    // Shows the committed value, or restores the previous one when the parent doesn't accept the change.
    syncText();
  }

  /** The value in the field, including the text the user has typed but not committed yet. */
  function readValue(): number | null {
    const raw = text.value.trim();
    if (raw === "") return null;

    const parsed = numberFormat.value.parse(raw);
    return Number.isNaN(parsed) ? (modelValue.value ?? null) : parsed;
  }

  function commitText() {
    const raw = text.value.trim();

    if (raw === "") {
      setValue(null);
      return;
    }

    const parsed = numberFormat.value.parse(raw);
    if (Number.isNaN(parsed)) syncText();
    else {
      const { min, max } = toValue(options);
      setValue(clamp(parsed, min ?? Number.NEGATIVE_INFINITY, max ?? Number.POSITIVE_INFINITY));
    }
  }

  /** Steps the value in the direction and returns whether it changed. */
  function stepBy(direction: 1 | -1): boolean {
    const { step, min, max } = toValue(options);

    const current = readValue();
    const next = stepValue(current, step, direction, { min, max });

    setValue(next);
    return next !== current;
  }

  watch([modelValue, numberFormat], syncText, { immediate: true });

  return { text, numberFormat, readValue, setValue, commitText, stepBy };
}
