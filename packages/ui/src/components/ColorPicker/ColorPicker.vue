<script lang="ts">
/** The channel that a key changes in the area, and by how much. */
const AREA_KEYS: Record<string, [channel: "s" | "v", delta: number]> = {
  ArrowLeft: ["s", -1],
  ArrowRight: ["s", 1],
  ArrowUp: ["v", 1],
  ArrowDown: ["v", -1],
};

/** The browser would apply these keys to the focused slider, which is only one axis of the area. */
const BLOCKED_AREA_KEYS = new Set(["PageUp", "PageDown", "Home", "End"]);

/** How much a key changes the hue. */
const HUE_KEYS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: 1,
  ArrowDown: -1,
};
</script>

<script setup lang="ts">
import { useEventListener } from "@vueuse/core";
import { clamp } from "es-toolkit";
import { computed, ref, useTemplateRef, watch } from "vue";

import { useLocale } from "../../composables/useLocale.ts";
import { hexToHsv, hsvToHex, isValidHex } from "../../utils/color.ts";
import type { HSV } from "../../utils/color.ts";

export interface ColorPickerProps {
  /** Whether the color picker is disabled. */
  disabled?: boolean;
}

const modelValue = defineModel<string>({ default: "#FF0000" });
const props = defineProps<ColorPickerProps>();
const emit = defineEmits<{
  change: [value: string];
}>();

const locale = useLocale();

const hsv = ref(hexToHsv(modelValue.value));
watch(modelValue, (value) => {
  // HEX has no hue for gray, and no hue or saturation for black, so `hsv` stays while it gives the same color.
  if (!isValidHex(value) || value.toUpperCase() === hsvToHex(hsv.value)) return;
  hsv.value = hexToHsv(value);
});

const color = computed(() => hsvToHex(hsv.value));
const hueColor = computed(() => hsvToHex({ h: hsv.value.h, s: 100, v: 100 }));

const area = useTemplateRef<HTMLElement>("area");
const saturationSlider = useTemplateRef<HTMLInputElement>("saturationSlider");
const brightnessSlider = useTemplateRef<HTMLInputElement>("brightnessSlider");

/** The color at the start of the current drag, or `undefined` when there is no drag. */
let dragStartColor: string | undefined;

// The drag goes on outside the area, so the listeners are on the window.
useEventListener("pointermove", onPointermove);
useEventListener("pointerup", onPointerup);
useEventListener("pointercancel", endDrag);

function update(channels: Partial<HSV>) {
  hsv.value = { ...hsv.value, ...channels };
  modelValue.value = color.value;
}

function updateFromPointer(event: PointerEvent) {
  const rect = area.value!.getBoundingClientRect();
  update({
    s: clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100),
    v: 100 - clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100),
  });
}

function step(channel: keyof HSV, delta: number, max: number) {
  const previousColor = color.value;
  update({ [channel]: clamp(Math.round(hsv.value[channel]) + delta, 0, max) });
  if (color.value !== previousColor) emit("change", color.value);
}

function hasModifier(event: KeyboardEvent) {
  return event.altKey || event.ctrlKey || event.metaKey;
}

function endDrag() {
  if (dragStartColor === undefined) return;

  if (color.value !== dragStartColor) emit("change", color.value);
  dragStartColor = undefined;
}

function onSliderInput(channel: keyof HSV, event: Event) {
  update({ [channel]: Number((event.target as HTMLInputElement).value) });
}

function onSliderChange() {
  emit("change", color.value);
}

function onAreaKeydown(event: KeyboardEvent) {
  if (hasModifier(event)) return;
  if (BLOCKED_AREA_KEYS.has(event.key)) return event.preventDefault();

  const key = AREA_KEYS[event.key];
  if (!key) return;

  // A range input would change only its own channel.
  event.preventDefault();

  // The focus follows the changed channel, so that a screen reader announces its value.
  const [channel, delta] = key;
  (channel === "s" ? saturationSlider : brightnessSlider).value?.focus();
  step(channel, delta, 100);
}

function onHueKeydown(event: KeyboardEvent) {
  const delta = HUE_KEYS[event.key];
  if (!delta || hasModifier(event)) return;

  // Firefox swaps `ArrowLeft` and `ArrowRight` on a vertical range input.
  event.preventDefault();
  step("h", delta, 360);
}

function onPointerdown(event: PointerEvent) {
  if (props.disabled || event.button !== 0) return;

  // The browser would move the focus away from the slider and select text during the drag.
  event.preventDefault();
  saturationSlider.value?.focus({ preventScroll: true });

  dragStartColor = color.value;
  updateFromPointer(event);
}

function onPointermove(event: PointerEvent) {
  if (dragStartColor !== undefined) updateFromPointer(event);
}

function onPointerup(event: PointerEvent) {
  onPointermove(event);
  endDrag();
}
</script>

<template>
  <div data-slot="color-picker" :class="$style.colorPicker">
    <div
      ref="area"
      role="group"
      :aria-label="locale.messages.colorPicker.area"
      data-slot="color-picker-area"
      :class="$style.colorPickerArea"
      :style="{ backgroundColor: hueColor }"
      @pointerdown="onPointerdown"
      @keydown="onAreaKeydown"
    >
      <input
        ref="saturationSlider"
        type="range"
        min="0"
        max="100"
        :value="hsv.s"
        :disabled="disabled"
        :aria-label="locale.messages.colorPicker.saturation"
        :aria-valuetext="`${Math.round(hsv.s)}%`"
        data-slot="color-picker-saturation"
        :class="$style.colorPickerSaturation"
        @input="onSliderInput('s', $event)"
        @change="onSliderChange"
      />
      <input
        ref="brightnessSlider"
        type="range"
        min="0"
        max="100"
        :value="hsv.v"
        :disabled="disabled"
        :aria-label="locale.messages.colorPicker.brightness"
        :aria-valuetext="`${Math.round(hsv.v)}%`"
        data-slot="color-picker-brightness"
        :class="$style.colorPickerBrightness"
        @input="onSliderInput('v', $event)"
        @change="onSliderChange"
      />
      <div
        aria-hidden="true"
        data-slot="color-picker-area-thumb"
        :class="$style.colorPickerAreaThumb"
        :style="{ left: `${hsv.s}%`, top: `${100 - hsv.v}%`, backgroundColor: color }"
      />
    </div>

    <div data-slot="color-picker-hue" :class="$style.colorPickerHue" :style="{ '--color-picker-hue-color': hueColor }">
      <input
        type="range"
        min="0"
        max="360"
        :value="hsv.h"
        :disabled="disabled"
        aria-orientation="vertical"
        :aria-label="locale.messages.colorPicker.hue"
        :aria-valuetext="`${Math.round(hsv.h)}°`"
        data-slot="color-picker-hue-input"
        :class="$style.colorPickerHueInput"
        @keydown="onHueKeydown"
        @input="onSliderInput('h', $event)"
        @change="onSliderChange"
      />
    </div>
  </div>
</template>

<style module>
.color-picker {
  display: flex;
  gap: calc(var(--spacing) * 4);

  &:has(:disabled) {
    opacity: 75%;
  }
}

.color-picker-area {
  touch-action: none;
  cursor: pointer;

  position: relative;

  width: calc(var(--spacing) * 42);
  height: calc(var(--spacing) * 42);
  border-radius: var(--radius-md);

  background-image:
    linear-gradient(to top, #000 0%, rgb(0 0 0 / 0%) 100%),
    linear-gradient(to right, #fff 0%, rgb(255 255 255 / 0%) 100%);

  &:has(:disabled) {
    cursor: not-allowed;
  }
}

/* The sliders serve the keyboard and assistive technology. The pointer works on the area itself. */
.color-picker-saturation,
.color-picker-brightness {
  pointer-events: none;

  position: absolute;
  inset: 0;

  margin: 0;

  opacity: 0%;
}

.color-picker-area-thumb {
  pointer-events: none;

  position: absolute;
  translate: -50% -50%;

  width: calc(var(--spacing) * 4);
  height: calc(var(--spacing) * 4);
  border-radius: var(--radius-full);

  box-shadow: 0 0 0 2px var(--color-white);
}

.color-picker-area:has(:focus-visible) > .color-picker-area-thumb {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.color-picker-hue {
  position: relative;

  width: calc(var(--spacing) * 2);
  height: calc(var(--spacing) * 42);
  border-radius: var(--radius-md);

  background-image: linear-gradient(to top, red 0%, yellow 17%, lime 33%, cyan 50%, blue 67%, magenta 83%, red 100%);
}

/* The input is longer than the track by one thumb, so that the thumb's center reaches both ends of the track. */
.color-picker-hue-input {
  --thumb-size: calc(var(--spacing) * 4);

  cursor: pointer;

  position: absolute;
  top: calc(var(--thumb-size) / -2);
  left: 50%;
  translate: -50% 0;

  direction: rtl;

  width: var(--thumb-size);
  height: calc(100% + var(--thumb-size));
  margin: 0;

  /* `rtl` puts the minimum at the bottom, so that `ArrowUp` moves the thumb up. */
  writing-mode: vertical-lr;

  appearance: none;
  background: transparent;

  &::-webkit-slider-thumb {
    width: var(--thumb-size);
    height: var(--thumb-size);
    border: none;
    border-radius: var(--radius-full);

    appearance: none;
    background-color: var(--color-picker-hue-color);
    box-shadow: 0 0 0 2px var(--color-white);
  }

  &::-moz-range-thumb {
    width: var(--thumb-size);
    height: var(--thumb-size);
    border: none;
    border-radius: var(--radius-full);

    background-color: var(--color-picker-hue-color);
    box-shadow: 0 0 0 2px var(--color-white);
  }

  &:disabled {
    cursor: not-allowed;
  }

  &:focus-visible {
    outline-style: none;
  }

  &:focus-visible::-webkit-slider-thumb {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &:focus-visible::-moz-range-thumb {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }
}
</style>
