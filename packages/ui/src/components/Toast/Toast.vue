<script setup lang="ts">
import { useRafFn } from "@vueuse/core";
import { computed, ref, watch } from "vue";

import { useLocale } from "../../composables/useLocale.ts";
import Button from "../Button/Button.vue";
import type { ButtonProps } from "../Button/Button.vue";
import Progress from "../Progress/Progress.vue";
import type { ProgressProps } from "../Progress/Progress.vue";

export interface ToastProps {
  title?: string;
  description?: string;

  /**
   * The color of the progress bar.
   * @default "primary"
   */
  color?: ProgressProps["color"];

  /**
   * Whether the toast is a result of a user action (`foreground`) or of a background task (`background`).
   * Screen readers announce a foreground toast immediately, and a background one when the user is idle.
   * @default "foreground"
   */
  type?: "foreground" | "background";

  /**
   * The time in milliseconds before the toast closes. Pass `Infinity` to keep it open.
   * @default 5000
   */
  duration?: number;
  /** Whether the countdown is paused. */
  paused?: boolean;

  /** The action buttons under the title and description. A click on any of them also closes the toast. */
  actions?: ButtonProps[];
}

export interface ToastEmits {
  /** The time is over, or the user closed the toast. */
  close: [];
}

const props = withDefaults(defineProps<ToastProps>(), {
  color: "primary",
  type: "foreground",
  duration: 5000,
});
const emit = defineEmits<ToastEmits>();

const locale = useLocale();

const remaining = ref(props.duration);
const progress = computed(() => {
  // Rounded, so that the toast renders only when the bar changes and not on every frame.
  return Math.round((remaining.value / props.duration) * 100);
});

const countdown = useRafFn(
  ({ delta }) => {
    remaining.value = Math.max(0, remaining.value - delta);
    if (remaining.value > 0) return;

    countdown.pause();
    emit("close");
  },
  { immediate: false },
);
watch(
  () => !props.paused && Number.isFinite(props.duration),
  (isRunning) => (isRunning ? countdown.resume() : countdown.pause()),
  { immediate: true },
);
</script>

<template>
  <div
    :role="type === 'foreground' ? 'alert' : 'status'"
    aria-atomic="true"
    data-slot="toast"
    :class="$style.toast"
    @keydown.esc.stop.prevent="emit('close')"
  >
    <div data-slot="toast-content" :class="$style.toastContent">
      <p v-if="title" data-slot="toast-title" :class="$style.toastTitle">{{ title }}</p>
      <p v-if="description" data-slot="toast-description" :class="$style.toastDescription">{{ description }}</p>

      <div v-if="actions?.length" data-slot="toast-actions" :class="$style.toastActions">
        <Button v-for="(action, index) in actions" :key="index" size="sm" v-bind="action" @click="emit('close')" />
      </div>
    </div>

    <Button
      icon="close"
      color="neutral"
      variant="link"
      :aria-label="locale.messages.toast.close"
      data-slot="toast-close"
      :class="$style.toastClose"
      @click="emit('close')"
    />

    <!-- The countdown is hidden from assistive technology, because a screen reader could announce every change of its value. -->
    <Progress
      v-if="Number.isFinite(duration)"
      :value="progress"
      :color="color"
      aria-hidden="true"
      data-slot="toast-progress"
      :class="$style.toastProgress"
    />
  </div>
</template>

<style module>
.toast {
  position: relative;

  overflow: hidden;
  display: flex;
  gap: calc(var(--spacing) * 2.5);
  align-items: flex-start;

  padding: calc(var(--spacing) * 4);
  border-radius: var(--radius-lg);

  background-color: var(--background-color-default);
  box-shadow:
    0 0 0 1px var(--border-color-default),
    var(--shadow-lg);
}

.toast-content {
  display: flex;
  flex: 1;
  flex-direction: column;

  width: 0;
}

.toast-title {
  font-size: var(--text-sm);
  font-weight: 500;
}

.toast-description {
  font-size: var(--text-sm);
  color: var(--text-color-muted);
  white-space: pre-line;

  .toast-title + & {
    margin-top: calc(var(--spacing) * 1);
  }
}

.toast-actions {
  display: flex;
  flex-shrink: 0;
  gap: calc(var(--spacing) * 1.5);
  align-items: flex-start;

  margin-top: calc(var(--spacing) * 2.5);
}

.toast-close[data-slot="toast-close"] {
  padding: 0;
}

.toast-progress[data-slot="toast-progress"] {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
}
</style>
