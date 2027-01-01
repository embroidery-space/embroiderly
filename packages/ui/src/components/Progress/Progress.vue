<script setup lang="ts">
import { clamp, round } from "es-toolkit";
import { computed } from "vue";

export interface ProgressProps {
  /** The progress value (0–100). When omitted, the progress bar is indeterminate. */
  value?: number;

  /**
   * The color of the progress bar.
   * @default "primary"
   */
  color?: "primary" | "error" | "warning" | "success" | "info" | "help" | "neutral";
}

const { value, color = "primary" } = defineProps<ProgressProps>();

const percent = computed(() => (value === undefined ? undefined : clamp(round(value), 0, 100)));
</script>

<template>
  <div
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="percent"
    data-slot="progress"
    :class="[$style.progress, $style[`color-${color}`]]"
  >
    <div data-slot="progress-indicator" :class="$style.progressIndicator"></div>
  </div>
</template>

<style module>
.progress {
  position: relative;

  overflow: hidden;

  width: 100%;
  height: calc(var(--spacing) * 1);

  border-radius: var(--radius-full);

  background-color: var(--background-color-accented);
}

.progress-indicator {
  width: 100%;
  height: 100%;
  border-radius: var(--radius-full);

  .color-primary > & {
    background-color: var(--color-primary);
  }

  .color-error > & {
    background-color: var(--color-error);
  }

  .color-warning > & {
    background-color: var(--color-warning);
  }

  .color-success > & {
    background-color: var(--color-success);
  }

  .color-info > & {
    background-color: var(--color-info);
  }

  .color-help > & {
    background-color: var(--color-help);
  }

  .color-neutral > & {
    background-color: var(--background-color-inverted);
  }

  .progress[aria-valuenow] > & {
    transform: translateX(calc((v-bind(percent) - 100) * 1%));
  }

  .progress:not([aria-valuenow]) > & {
    animation: global(carousel) 2s ease-in-out infinite;
  }
}
</style>
