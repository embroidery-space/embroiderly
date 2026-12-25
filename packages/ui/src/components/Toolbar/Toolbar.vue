<script setup lang="ts">
import { useMutationObserver } from "@vueuse/core";
import { onMounted, useTemplateRef, watch } from "vue";

import { useRovingFocus } from "../../composables/useRovingFocus.ts";

export interface ToolbarProps {
  /**
   * The orientation of the toolbar, which decides the arrow keys that move between its controls.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";
}

export interface ToolbarSlots {
  /** The controls of the toolbar. */
  default(): any;
}

const props = withDefaults(defineProps<ToolbarProps>(), {
  orientation: "horizontal",
});
defineSlots<ToolbarSlots>();

const toolbar = useTemplateRef("toolbar");

/** The controls that share the tab stop. Popups and elements with `data-toolbar-skip` aren't part of the toolbar. */
function getItems() {
  const root = toolbar.value;
  if (!root) return [];

  return Array.from(root.querySelectorAll<HTMLElement>("button, a[href], input")).filter((element) => {
    if (Object.hasOwn(element.dataset, "toolbarSkip")) return false;
    const popup = element.closest("[popover]");
    return !popup || !root.contains(popup);
  });
}

const { current, getTabindex, onFocusin, onKeydown } = useRovingFocus({
  items: getItems,
  orientation: () => props.orientation,
});

function updateTabStop() {
  const items = getItems();

  // A disabled control can't get focus, so the first enabled one takes the tab stop from it.
  if (!items[current.value] || items[current.value]!.matches(":disabled")) {
    current.value = Math.max(
      items.findIndex((item) => !item.matches(":disabled")),
      0,
    );
  }

  for (const [index, item] of items.entries()) item.tabIndex = getTabindex(index);
}

watch(current, updateTabStop);
useMutationObserver(toolbar, updateTabStop, { childList: true, subtree: true, attributeFilter: ["disabled"] });

function onToolbarKeydown(event: KeyboardEvent) {
  // A control that handles the key itself keeps it.
  if (!event.defaultPrevented) onKeydown(event);
}

onMounted(updateTabStop);
</script>

<template>
  <div
    ref="toolbar"
    role="toolbar"
    :aria-orientation="orientation"
    data-slot="toolbar"
    @focusin="onFocusin"
    @keydown="onToolbarKeydown"
  >
    <slot />
  </div>
</template>
