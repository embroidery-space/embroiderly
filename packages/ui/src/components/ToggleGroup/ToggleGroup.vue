<script setup lang="ts" generic="T extends ToggleGroupItem">
import { computed, useId, useTemplateRef, watch } from "vue";

import { useRovingFocus } from "../../composables/useRovingFocus.ts";
import { useShortcuts } from "../../composables/useShortcuts.ts";
import Button from "../Button/Button.vue";
import Tooltip from "../Tooltip/Tooltip.vue";
import type { TooltipProps } from "../Tooltip/Tooltip.vue";

export interface ToggleGroupItem {
  /** The icon to display. */
  icon: string;

  /** Visible text beside the button (for expanded mode). */
  label?: string;
  /** Visible text below the label (expanded mode). */
  description?: string;

  /** The value of the item. */
  value: string | number;

  /** Keyboard shortcut that selects the item. It is also displayed in the tooltip. */
  shortcut?: string;
  /** Hover tooltip text (for compact/collapsed mode). */
  tooltip?: string;
}

export interface ToggleGroupProps<T extends ToggleGroupItem = ToggleGroupItem> extends Pick<
  TooltipProps,
  "delayDuration"
> {
  /** The items to display. */
  items: T[];

  /**
   * The orientation of the toggle group.
   * @default "horizontal"
   */
  orientation?: "vertical" | "horizontal";

  /**
   * Whether a click on the pressed item releases it, which leaves the group without a value.
   * @default true
   */
  deselectable?: boolean;

  /** Whether the toggle group is disabled. */
  disabled?: boolean;

  /** Additional options for the tooltip. */
  tooltipOptions?: Pick<TooltipProps, "side">;
}

const modelValue = defineModel<string | number | undefined>();
const props = withDefaults(defineProps<ToggleGroupProps<T>>(), {
  orientation: "horizontal",
  deselectable: true,
});

const id = useId();

const group = useTemplateRef("group");
const { current, getTabindex, onFocusin, onKeydown } = useRovingFocus({
  items: () => Array.from(group.value?.querySelectorAll<HTMLElement>('[data-slot="toggle-group-button"]') ?? []),
  orientation: () => props.orientation,
});

/** The button that `Tab` moves to: the pressed one, or the first one. */
const entryIndex = computed(() =>
  Math.max(
    props.items.findIndex((item) => item.value === modelValue.value),
    0,
  ),
);

function resetTabStop() {
  current.value = entryIndex.value;
}
watch([entryIndex, () => props.items.length], resetTabStop, { immediate: true });

function onFocusout(event: FocusEvent) {
  if (!group.value?.contains(event.relatedTarget as Node | null)) resetTabStop();
}

function onClick(item: T) {
  if (modelValue.value !== item.value) modelValue.value = item.value;
  else if (props.deselectable) modelValue.value = undefined;
}

useShortcuts(() => {
  return Object.fromEntries(
    props.items
      .filter((item) => item.shortcut)
      .map((item) => [
        item.shortcut!,
        () => {
          if (props.disabled) return;
          modelValue.value = item.value;
        },
      ]),
  );
});
</script>

<template>
  <div
    ref="group"
    role="group"
    data-slot="toggle-group"
    :class="[$style.toggleGroup, $style[`orientation-${orientation}`], disabled && $style.disabled]"
    @focusin="onFocusin"
    @focusout="onFocusout"
    @keydown="onKeydown"
  >
    <div
      v-for="(item, index) in items"
      :key="item.value"
      data-slot="toggle-group-item"
      :class="[$style.toggleGroupItem, item.description && $style.hasDescription]"
    >
      <Tooltip
        v-bind="tooltipOptions"
        :text="item.label ? undefined : item.tooltip"
        :shortcut="item.shortcut"
        :disabled="disabled"
        :delay-duration="delayDuration"
      >
        <Button
          :id="`${id}-${index}`"
          :icon="item.icon"
          :variant="item.value === modelValue ? 'soft' : 'ghost'"
          color="neutral"
          square
          :disabled="disabled"
          :tabindex="getTabindex(index)"
          :aria-pressed="item.value === modelValue"
          :aria-label="item.label ?? item.tooltip"
          data-slot="toggle-group-button"
          @click="onClick(item)"
        />
      </Tooltip>

      <div v-if="item.label || item.description" data-slot="toggle-group-text" :class="$style.toggleGroupText">
        <label
          v-if="item.label"
          :for="`${id}-${index}`"
          data-slot="toggle-group-label"
          :class="$style.toggleGroupLabel"
        >
          {{ item.label }}
        </label>
        <p v-if="item.description" data-slot="toggle-group-description" :class="$style.toggleGroupDescription">
          {{ item.description }}
        </p>
      </div>
    </div>
  </div>
</template>

<style module>
.toggle-group {
  display: flex;
  gap: calc(var(--spacing) * 1);

  &.orientation-vertical {
    flex-direction: column;
  }

  &.orientation-horizontal {
    flex-direction: row;
  }
}

.toggle-group-item {
  display: flex;
  align-items: center;

  &.has-description {
    align-items: flex-start;
  }
}

.toggle-group-text {
  width: 100%;
  margin-inline-start: calc(var(--spacing) * 2);

  font-size: var(--text-sm);

  /* The button fades itself, so only the text beside it needs the opacity. */
  .disabled & {
    opacity: 75%;
  }
}

.toggle-group-label {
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

.toggle-group-description {
  color: var(--text-color-muted);

  .disabled & {
    cursor: not-allowed;
  }
}
</style>
