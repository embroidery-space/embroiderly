<script setup lang="ts">
import { clamp, round } from "es-toolkit";
import { ref, watch } from "vue";

import { useLocale } from "../../composables/useLocale.ts";
import ButtonIcon from "../ButtonIcon/ButtonIcon.vue";
import FormField from "../FormField/FormField.vue";
import type { FormFieldProps } from "../FormField/FormField.vue";
import InputNumber from "../InputNumber/InputNumber.vue";
import type { InputNumberProps } from "../InputNumber/InputNumber.vue";

export interface InputDimensionsProps {
  /**
   * The layout orientation of the two inputs.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";

  /**
   * The initial aspect ratio (`width / height`) to use for proportional locking.
   * When provided, the aspect ratio lock is initially active.
   */
  aspectRatio?: number;

  /** Whether the component is disabled. */
  disabled?: boolean;

  /** Additional options for the width `FormField` wrapper. */
  widthFieldOptions?: FormFieldProps;
  /** Additional options for the height `FormField` wrapper. */
  heightFieldOptions?: FormFieldProps;

  /** Additional options for the width `InputNumber` component. */
  widthInputOptions?: Omit<InputNumberProps, "modelValue" | "disabled">;
  /** Additional options for the height `InputNumber` component. */
  heightInputOptions?: Omit<InputNumberProps, "modelValue" | "disabled">;
}

/** The width. Clearing the field restores the previous value. */
const width = defineModel<number>("width");
/** The height. Clearing the field restores the previous value. */
const height = defineModel<number>("height");
const props = withDefaults(defineProps<InputDimensionsProps>(), {
  orientation: "horizontal",
});

const locale = useLocale();

const storedAspectRatio = ref(toAspectRatio(props.aspectRatio));
const aspectRatioLocked = ref(storedAspectRatio.value !== undefined);

watch(
  () => props.aspectRatio,
  (newRatio) => {
    const ratio = toAspectRatio(newRatio);
    if (ratio !== undefined) {
      aspectRatioLocked.value = true;
      storedAspectRatio.value = ratio;
    }
  },
);

/** A ratio of an empty size (`NaN`, `0` or `Infinity`) can't keep proportions, so it counts as absent. */
function toAspectRatio(ratio: number | undefined) {
  return ratio !== undefined && Number.isFinite(ratio) && ratio > 0 ? ratio : undefined;
}

function toggleAspectRatioLock() {
  aspectRatioLocked.value = !aspectRatioLocked.value;
  if (aspectRatioLocked.value && width.value && height.value) {
    storedAspectRatio.value = toAspectRatio(width.value / height.value);
  }
}

/** Fits a calculated dimension into the precision and the bounds of its field. */
function fitToField(value: number, options: InputDimensionsProps["widthInputOptions"]) {
  const precision = options?.formatOptions?.maximumFractionDigits ?? 0;
  return clamp(
    round(value, precision),
    options?.min ?? Number.NEGATIVE_INFINITY,
    options?.max ?? Number.POSITIVE_INFINITY,
  );
}

// An empty field emits `null`. When it isn't passed on, the field restores the previous value.
function onWidthChange(value: number | null | undefined) {
  if (typeof value !== "number") return;

  width.value = value;
  if (aspectRatioLocked.value && storedAspectRatio.value) {
    height.value = fitToField(value / storedAspectRatio.value, props.heightInputOptions);
  }
}

function onHeightChange(value: number | null | undefined) {
  if (typeof value !== "number") return;

  height.value = value;
  if (aspectRatioLocked.value && storedAspectRatio.value) {
    width.value = fitToField(value * storedAspectRatio.value, props.widthInputOptions);
  }
}
</script>

<template>
  <div data-slot="input-dimensions" :class="[$style.inputDimensions, $style[`orientation-${orientation}`]]">
    <FormField v-bind="widthFieldOptions">
      <InputNumber
        v-bind="widthInputOptions"
        :disabled="disabled"
        :model-value="width"
        @update:model-value="onWidthChange"
      />
    </FormField>

    <ButtonIcon
      :icon="aspectRatioLocked ? 'link' : 'unlink'"
      :tooltip="locale.messages.inputDimensions.lockAspectRatio"
      :color="aspectRatioLocked ? 'primary' : 'neutral'"
      variant="ghost"
      :disabled="disabled"
      data-slot="input-dimensions-lock-button"
      :class="$style.inputDimensionsLockButton"
      :aria-pressed="aspectRatioLocked"
      @click="toggleAspectRatioLock"
    />

    <FormField v-bind="heightFieldOptions">
      <InputNumber
        v-bind="heightInputOptions"
        :disabled="disabled"
        :model-value="height"
        @update:model-value="onHeightChange"
      />
    </FormField>
  </div>
</template>

<style module>
.input-dimensions {
  display: flex;
  gap: calc(var(--spacing) * 2);

  &.orientation-vertical {
    position: relative;

    flex-direction: column;

    padding-left: calc(var(--spacing) * 8);
  }
}

.input-dimensions-lock-button {
  .orientation-horizontal > & {
    align-self: flex-end;

    margin-bottom: calc(var(--spacing) * 0.5);
  }

  .orientation-vertical > & {
    position: absolute;
    top: 50%;
    left: 0;
    translate: 0 -50%;
  }
}
</style>
