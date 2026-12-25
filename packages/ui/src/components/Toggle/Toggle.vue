<script setup lang="ts">
import { useId } from "vue";

import { useShortcuts } from "../../composables/useShortcuts.ts";
import Button from "../Button/Button.vue";
import Tooltip from "../Tooltip/Tooltip.vue";
import type { TooltipProps } from "../Tooltip/Tooltip.vue";

export interface ToggleProps extends Pick<TooltipProps, "delayDuration"> {
  /** Visible text beside the button (for expanded mode). */
  label?: string;
  /** Visible text below the label (for expanded mode). */
  description?: string;

  /** The icon to display. */
  icon: string;

  /** Keyboard shortcut that toggles the button. It is also displayed in the tooltip. */
  shortcut?: string;
  /** Hover tooltip text (for compact mode). */
  tooltip?: string;
  /** Additional options for the tooltip. */
  tooltipOptions?: Pick<TooltipProps, "side">;

  /** Whether the toggle is disabled. */
  disabled?: boolean;
}

const modelValue = defineModel<boolean>();
const props = defineProps<ToggleProps>();

const id = useId();

function toggle() {
  if (!props.disabled) modelValue.value = !modelValue.value;
}

useShortcuts(() => (props.shortcut ? { [props.shortcut]: toggle } : {}));
</script>

<template>
  <div data-slot="toggle" :class="[$style.toggle, disabled && $style.disabled, description && $style.hasDescription]">
    <Tooltip
      v-bind="tooltipOptions"
      :text="label ? undefined : tooltip"
      :shortcut="shortcut"
      :disabled="disabled"
      :delay-duration="delayDuration"
    >
      <Button
        :id="id"
        :icon="icon"
        :variant="modelValue ? 'soft' : 'ghost'"
        color="neutral"
        square
        :disabled="disabled"
        :aria-pressed="!!modelValue"
        :aria-label="label ?? tooltip"
        data-slot="toggle-button"
        @click="toggle"
      />
    </Tooltip>

    <div v-if="label || description" data-slot="toggle-text" :class="$style.toggleText">
      <label v-if="label" :for="id" data-slot="toggle-label" :class="$style.toggleLabel">{{ label }}</label>
      <p v-if="description" data-slot="toggle-description" :class="$style.toggleDescription">
        {{ description }}
      </p>
    </div>
  </div>
</template>

<style module>
.toggle {
  position: relative;

  display: flex;
  align-items: center;

  &.has-description {
    align-items: flex-start;
  }
}

.toggle-text {
  width: 100%;
  margin-inline-start: calc(var(--spacing) * 2);

  font-size: var(--text-sm);

  /* The button fades itself, so only the text beside it needs the opacity. */
  .disabled > & {
    opacity: 75%;
  }
}

.toggle-label {
  display: block;

  font-weight: 500;
  color: var(--text-color-default);

  .disabled & {
    cursor: not-allowed;
  }

  &:not(:disabled):hover {
    cursor: pointer;
  }
}

.toggle-description {
  color: var(--text-color-muted);

  .disabled & {
    cursor: not-allowed;
  }
}
</style>
