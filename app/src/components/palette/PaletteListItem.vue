<script setup lang="ts">
import { Tooltip } from "@embroiderly/ui";

import type { BasePaletteItem, PaletteSettings } from "~/lib/pattern/";

interface PaletteItemProps {
  paletteItem: BasePaletteItem;
  selected: boolean;
  displaySettings: PaletteSettings;
}

defineOptions({ inheritAttrs: false });

const { paletteItem, selected, displaySettings } = defineProps<PaletteItemProps>();
</script>

<template>
  <Tooltip :text="paletteItem.getTitle()" :delay-duration="200" side="left">
    <div
      v-bind="$attrs"
      :class="[$style.root, { [$style.selected]: selected }]"
      :style="{
        '--palitem-color': paletteItem.hex,

        backgroundColor: 'var(--palitem-color)',
        color: `contrast-color(var(--palitem-color)) !important`,
      }"
    >
      <slot />
      <span v-show="!displaySettings.colorOnly" :class="$style.title">
        {{ paletteItem.getTitle(displaySettings) }}
      </span>
    </div>
  </Tooltip>
</template>

<style module>
.root {
  display: flex;
  gap: calc(var(--spacing) * 2);
  align-items: center;

  width: 100%;
  min-width: 0;
  min-height: calc(var(--spacing) * 7);
  padding-inline: calc(var(--spacing) * 1.5);
  border-radius: var(--radius-md);

  outline: 2px solid transparent;
  outline-offset: -4px;

  &.selected {
    outline-color: contrast-color(var(--palitem-color));
  }

  /* The highlight of the listbox option that contains the item, dashed to tell it apart from the selection. */
  [data-highlighted] > &:not(.selected) {
    outline-color: contrast-color(var(--palitem-color));
    outline-style: dashed;
  }
}

.title {
  overflow: hidden;

  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
