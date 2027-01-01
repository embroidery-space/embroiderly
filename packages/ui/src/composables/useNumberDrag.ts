import { toValue } from "vue";
import type { MaybeRefOrGetter } from "vue";

import { dragValue } from "../utils/number.ts";
import type { NumberBounds } from "../utils/number.ts";

/** The distance in px that the pointer must travel before a press becomes a drag, so that a click isn't one. */
const DRAG_THRESHOLD = 4;

export interface UseNumberDragOptions {
  disabled: MaybeRefOrGetter<boolean | undefined>;
  /** The current value of the field. */
  value: MaybeRefOrGetter<number | null>;
  /** The bounds and the step of the value. */
  options: MaybeRefOrGetter<NumberBounds & { step: number }>;

  /** Called with the new value while the field is dragged. */
  onChange: (value: number) => void;
  /** Called when a drag ends. */
  onEnd: () => void;
}

interface DragState {
  pointerId: number;

  startX: number;
  startValue: number | null;
  /** The width of the field. */
  width: number;

  value: number | null;

  /** Whether the pointer has moved far enough for the press to be a drag, not a click. */
  active: boolean;
}

/**
 * Lets a press on the unfocused number field drag its value horizontally, as in Figma.
 * A click without a drag focuses the field and selects its text. A focused field keeps the native caret and selection behavior.
 *
 * Returns the listeners to bind to the `<input>` with `v-on`.
 */
export function useNumberDrag(config: UseNumberDragOptions) {
  let drag: DragState | null = null;

  function pointerdown(event: PointerEvent) {
    const input = event.currentTarget as HTMLInputElement;

    if (toValue(config.disabled) || event.button !== 0 || event.pointerType === "touch") return;
    if (input === document.activeElement) return;

    drag = {
      pointerId: event.pointerId,

      startX: event.clientX,
      startValue: toValue(config.value),
      width: input.clientWidth,

      value: null,

      active: false,
    };

    // Simulated pointers may not support capture.
    try {
      input.setPointerCapture(event.pointerId);
    } catch {
      // The drag still works while the pointer stays over the field.
    }
  }

  // The press focuses the field and selects text by default, and that can only be stopped on `mousedown`.
  function mousedown(event: MouseEvent) {
    if (drag) event.preventDefault();
  }

  function pointermove(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.pointerId) return;

    const dx = event.clientX - drag.startX;

    if (!drag.active) {
      if (Math.abs(dx) <= DRAG_THRESHOLD) return;

      // The value starts changing from the press value, with no jump at the threshold.
      drag.active = true;
      drag.startX = event.clientX;
      drag.value = drag.startValue;

      return;
    }

    drag.value = dragValue(drag.startValue, dx, { ...toValue(config.options), width: drag.width });
    config.onChange(drag.value);
  }

  function pointerup(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.pointerId) return;

    const { active } = drag;
    drag = null;

    if (active) {
      config.onEnd();
      return;
    }

    const input = event.currentTarget as HTMLInputElement;
    input.focus();
    input.select();
  }

  function pointercancel() {
    drag = null;
  }

  return { pointerdown, mousedown, pointermove, pointerup, pointercancel };
}
