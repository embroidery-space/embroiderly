<script setup lang="ts">
export interface SeparatorProps {
  /**
   * The orientation of the separator.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";

  /**
   * Whether the separator is purely visual.
   * A decorative separator is hidden from assistive technology.
   * Use it when the surrounding structure already conveys the grouping.
   * @default false
   */
  decorative?: boolean;
}

const { orientation = "horizontal", decorative = false } = defineProps<SeparatorProps>();
</script>

<template>
  <div
    :role="decorative ? undefined : 'separator'"
    :aria-orientation="decorative ? undefined : orientation"
    data-slot="separator"
    :class="[$style.separator, $style[`orientation-${orientation}`]]"
  ></div>
</template>

<style module>
.separator {
  flex-shrink: 0;

  border-color: var(--border-color-default);
  border-style: solid;

  &.orientation-horizontal {
    width: 100%;
    border-top-width: 1px;
  }

  &.orientation-vertical {
    height: 100%;
    border-inline-start-width: 1px;
  }
}
</style>
