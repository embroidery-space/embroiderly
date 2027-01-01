<script lang="ts">
/** The delay before a held step button starts repeating, in ms. */
const HOLD_DELAY = 400;
/** The interval of a held step button, in ms. */
const HOLD_INTERVAL = 60;
</script>

<script setup lang="ts">
import { clamp } from "es-toolkit";
import { computed, useTemplateRef } from "vue";

import { useFormField } from "../../composables/useFormField.ts";
import { useLocale } from "../../composables/useLocale.ts";
import { useNumberDrag } from "../../composables/useNumberDrag.ts";
import { useNumberField } from "../../composables/useNumberField.ts";
import { usePressAndHold } from "../../composables/usePressAndHold.ts";
import Button from "../Button/Button.vue";

export interface InputNumberStepButton {
  /** The accessible name of the button. Defaults to the kit's translation. */
  label?: string;
}

export interface InputNumberProps {
  /**
   * The style variant of the input.
   * @default "subtle"
   */
  variant?: "subtle" | "outline";

  /**
   * The layout of the step buttons.
   * - `horizontal`: the buttons are on the sides of the field, and the value is centered.
   * - `vertical`: the buttons are stacked at the end of the field.
   * @default "vertical"
   */
  orientation?: "horizontal" | "vertical";

  /** Whether the input is disabled. */
  disabled?: boolean;

  /** The minimum value of the input. */
  min?: number;
  /** The maximum value of the input. */
  max?: number;
  /**
   * The step size of the arrow keys, the mouse wheel and the step buttons.
   * @default 1
   */
  step?: number;
  /** The format options for the input display value. Only the `decimal` and `percent` styles are supported. */
  formatOptions?: Intl.NumberFormatOptions;

  /**
   * Whether to show the increment button. Pass an object to customize it.
   * @default true
   */
  increment?: boolean | InputNumberStepButton;
  /**
   * Whether to show the decrement button. Pass an object to customize it.
   * @default true
   */
  decrement?: boolean | InputNumberStepButton;
}

defineOptions({ inheritAttrs: false });

const modelValue = defineModel<number | null>();
const props = withDefaults(defineProps<InputNumberProps>(), {
  variant: "subtle",
  orientation: "vertical",

  step: 1,

  increment: true,
  decrement: true,
});

const locale = useLocale();
const { id, disabled, ariaAttrs, validateField } = useFormField(props);
const { text, numberFormat, readValue, setValue, commitText, stepBy } = useNumberField(modelValue, props, () =>
  validateField("change"),
);
const { start: startHold, stop: stopHold } = usePressAndHold(HOLD_DELAY, HOLD_INTERVAL);
const dragListeners = useNumberDrag({
  disabled,
  value: readValue,
  options: props,
  onChange: (value) => {
    if (value !== modelValue.value) modelValue.value = value;
  },
  onEnd: () => validateField("change"),
});
const inputRef = useTemplateRef("input");

function getStepButton(option: boolean | InputNumberStepButton, defaultLabel: string) {
  if (option === false) return null;
  return { label: (typeof option === "object" ? option.label : undefined) ?? defaultLabel };
}

const incrementButton = computed(() => getStepButton(props.increment, locale.value.messages.inputNumber.increment));
const decrementButton = computed(() => getStepButton(props.decrement, locale.value.messages.inputNumber.decrement));

const incrementDisabled = computed(
  () =>
    !!disabled.value ||
    (props.max !== undefined && typeof modelValue.value === "number" && modelValue.value >= props.max),
);
const decrementDisabled = computed(
  () =>
    !!disabled.value ||
    (props.min !== undefined && typeof modelValue.value === "number" && modelValue.value <= props.min),
);

const rangeStyle = computed(() => {
  const { min, max } = props;
  const value = modelValue.value;

  // The fill shows where the value sits in its range, so it needs both bounds.
  if (
    typeof value !== "number" ||
    min === undefined ||
    max === undefined ||
    !Number.isFinite(min + max) ||
    max <= min
  ) {
    return undefined;
  }

  const ratio = clamp((value - min) / (max - min), 0, 1);
  return { "--value-percent": `${ratio * 100}%` };
});

function onKeydown(event: KeyboardEvent) {
  if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;

  switch (event.key) {
    case "Enter": {
      // The default action still submits the surrounding form, after the value is committed.
      commitText();
      return;
    }
    case "ArrowUp": {
      stepBy(1);
      break;
    }
    case "ArrowDown": {
      stepBy(-1);
      break;
    }
    case "Home": {
      // Without a bound the key keeps moving the caret.
      if (props.min === undefined) return;
      setValue(props.min);
      break;
    }
    case "End": {
      if (props.max === undefined) return;
      setValue(props.max);
      break;
    }
    default: {
      return;
    }
  }

  event.preventDefault();
}

function onWheel(event: WheelEvent) {
  if (disabled.value || document.activeElement !== inputRef.value) return;
  // A mostly horizontal wheel is a scroll, not a step.
  if (event.deltaY === 0 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

  event.preventDefault();
  stepBy(event.deltaY < 0 ? 1 : -1);
}

function onBlur() {
  commitText();
  validateField("blur");
}

function onStepPointerdown(direction: 1 | -1, event: PointerEvent) {
  if (event.button === 0) startHold(() => stepBy(direction));
}

// A click without a press is made by assistive technology, so the press handler can't be the only way to step.
function onStepClick(direction: 1 | -1, event: MouseEvent) {
  if (event.detail === 0) stepBy(direction);
}
</script>

<template>
  <div
    data-slot="input-number"
    :class="[
      $style.inputNumber,
      $style[`variant-${variant}`],
      $style[`orientation-${orientation}`],
      incrementButton && $style.hasIncrement,
      decrementButton && $style.hasDecrement,
      rangeStyle && $style.hasRange,
    ]"
    :style="rangeStyle"
  >
    <input
      :id="id"
      ref="input"
      v-model="text"
      v-bind="{ ...$attrs, ...ariaAttrs }"
      type="text"
      role="spinbutton"
      inputmode="decimal"
      autocomplete="off"
      :disabled="disabled"
      :aria-roledescription="locale.messages.inputNumber.roleDescription"
      :aria-valuenow="modelValue ?? undefined"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuetext="typeof modelValue === 'number' ? numberFormat.format(modelValue) : undefined"
      data-slot="input-number-input"
      :class="$style.input"
      @keydown="onKeydown"
      @wheel="onWheel"
      @blur="onBlur"
      v-on="dragListeners"
    />

    <div v-if="incrementButton || decrementButton" data-slot="input-number-buttons" :class="$style.buttons">
      <Button
        v-if="incrementButton"
        square
        color="neutral"
        variant="link"
        :icon="orientation === 'horizontal' ? 'plus' : 'chevron-up'"
        :aria-label="incrementButton.label"
        :disabled="incrementDisabled"
        tabindex="-1"
        :class="[$style.stepButton, $style.increment]"
        @pointerdown="onStepPointerdown(1, $event)"
        @pointerup="stopHold"
        @pointerleave="stopHold"
        @pointercancel="stopHold"
        @mousedown.prevent
        @click="onStepClick(1, $event)"
      />

      <Button
        v-if="decrementButton"
        square
        color="neutral"
        variant="link"
        :icon="orientation === 'horizontal' ? 'minus' : 'chevron-down'"
        :aria-label="decrementButton.label"
        :disabled="decrementDisabled"
        tabindex="-1"
        :class="[$style.stepButton, $style.decrement]"
        @pointerdown="onStepPointerdown(-1, $event)"
        @pointerup="stopHold"
        @pointerleave="stopHold"
        @pointercancel="stopHold"
        @mousedown.prevent
        @click="onStepClick(-1, $event)"
      />
    </div>
  </div>
</template>

<style module>
.input-number {
  position: relative;

  display: inline-flex;
  align-items: center;

  min-width: 0;
}

.input {
  touch-action: pan-y;

  width: 100%;
  min-width: 0;

  padding-block: calc(var(--spacing) * 1.5);
  padding-inline: calc(var(--spacing) * 2.5);
  border-width: 0;
  border-radius: var(--radius-md);

  font-size: var(--text-sm);

  appearance: none;

  transition-timing-function: var(--default-transition-timing-function);
  transition-duration: var(--default-transition-duration);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke;

  /* A press on the unfocused field drags the value. */
  &:not(:focus, :disabled) {
    cursor: ew-resize;
  }

  &:focus {
    outline-style: none;
  }

  &:focus-visible {
    box-shadow: inset 0 0 0 2px var(--color-primary);
  }

  &:disabled {
    cursor: not-allowed;

    opacity: 75%;
  }

  .variant-subtle > & {
    background-color: var(--background-color-elevated);
    box-shadow: inset 0 0 0 1px var(--border-color-accented);
  }

  .variant-outline > & {
    background-color: var(--background-color-default);
    box-shadow: inset 0 0 0 1px var(--border-color-accented);
  }

  /* The fill shows the value inside its range. */
  .has-range > & {
    background-image: linear-gradient(
      to right,
      color-mix(in oklab, var(--color-primary) 20%, transparent) var(--value-percent),
      transparent var(--value-percent)
    );
  }

  .orientation-horizontal > & {
    text-align: center;
  }

  .orientation-vertical.has-increment > &,
  .orientation-vertical.has-decrement > & {
    padding-inline-end: calc(var(--spacing) * 8);
  }

  .orientation-horizontal.has-decrement > & {
    padding-inline-start: calc(var(--spacing) * 8);
  }

  .orientation-horizontal.has-increment > & {
    padding-inline-end: calc(var(--spacing) * 8);
  }

  .variant-subtle > &[aria-invalid="true"],
  .variant-outline > &[aria-invalid="true"] {
    box-shadow: inset 0 0 0 2px var(--color-error);
  }
}

.buttons {
  .orientation-vertical > & {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;

    display: flex;
    flex-direction: column;
    justify-content: center;

    padding-inline-end: calc(var(--spacing) * 1);
  }

  /* The buttons are positioned against the root, on its sides. */
  .orientation-horizontal > & {
    display: contents;
  }
}

.step-button {
  .orientation-vertical > .buttons > & {
    scale: 80%;

    padding-block: 0;
  }

  .orientation-horizontal > .buttons > & {
    position: absolute;
    inset-block: 0;

    width: calc(var(--spacing) * 8);

    padding: 0;

    &.increment {
      inset-inline-end: 0;
    }

    &.decrement {
      inset-inline-start: 0;
    }
  }
}
</style>
