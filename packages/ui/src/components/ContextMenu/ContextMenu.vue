<script setup lang="ts">
import { useEventListener } from "@vueuse/core";
import { computed, ref, useTemplateRef } from "vue";

import { useShortcuts, extractShortcuts } from "../../composables/useShortcuts.ts";
import { normalizeMenuItems } from "../../utils/menu.ts";
import MenuContent from "../Menu/MenuContent.vue";
import type { MenuInitialFocus, MenuItem, MenuItems } from "../Menu/MenuContent.vue";

export type ContextMenuItem = MenuItem;

export interface ContextMenuProps {
  items?: MenuItems;
  disabled?: boolean;
}

export interface ContextMenuSlots {
  default(): any;
}

const open = defineModel<boolean>("open", { default: false });
const props = defineProps<ContextMenuProps>();
defineSlots<ContextMenuSlots>();

const point = useTemplateRef<HTMLElement>("point");
const menu = useTemplateRef<InstanceType<typeof MenuContent>>("menu");

const normalizedItems = computed(() => normalizeMenuItems(props.items));
// Allow conflicts, since context menu usually duplicates options which may already be declared somewhere else in the application.
useShortcuts(extractShortcuts(normalizedItems), { conflictBehavior: "allow" });

const initialFocus = ref<MenuInitialFocus>("content");

/** Moves the zero-size anchor to a viewport point. */
function placePoint(x: number, y: number) {
  const element = point.value;
  if (!element) return;

  element.style.left = `${x}px`;
  element.style.top = `${y}px`;

  // A transformed ancestor becomes the containing block of a fixed element, so correct by the measured offset.
  const rect = element.getBoundingClientRect();
  element.style.left = `${2 * x - rect.left}px`;
  element.style.top = `${2 * y - rect.top}px`;
}

function isEventInMenu(event: Event) {
  return !!(menu.value?.$el as HTMLElement | undefined)?.contains(event.target as Node);
}

function show(x: number, y: number, focus: MenuInitialFocus) {
  placePoint(x, y);
  initialFocus.value = focus;
  open.value = true;
}

/** The point of a `contextmenu` event whose mouse button is still pressed. */
let pressedPoint: { x: number; y: number } | undefined;

function onContextmenu(event: MouseEvent) {
  if (props.disabled || event.defaultPrevented) return;
  event.preventDefault();

  // The browser's own menu is suppressed over this menu, and this menu must not move.
  if (isEventInMenu(event)) return;

  // On Linux and macOS `contextmenu` fires on the press, and the light dismiss on the release would close a menu that is already open.
  if (event.buttons) pressedPoint = { x: event.clientX, y: event.clientY };
  // A `contextmenu` while open moves the menu: right-click doesn't light-dismiss a popover in every engine.
  else show(event.clientX, event.clientY, "content");
}

function onKeydown(event: KeyboardEvent) {
  if (props.disabled || isEventInMenu(event)) return;

  // The two standard keyboard shortcuts for a context menu: the dedicated Context Menu key (`ContextMenu`) and `Shift+F10`.
  // The browser would fire a `contextmenu` event for them as well, but its position is not reliable, so the menu opens below the focused element here instead.
  if (!(event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))) return;
  event.preventDefault();

  const rect = (event.target as HTMLElement).getBoundingClientRect();
  show(rect.left, rect.bottom, "first");
}

useEventListener(
  window,
  "pointerup",
  () => {
    if (!pressedPoint) return;

    const { x, y } = pressedPoint;
    pressedPoint = undefined;
    show(x, y, "content");
  },
  { capture: true },
);
</script>

<template>
  <span data-slot="context-menu" :class="$style.contextMenu" @contextmenu="onContextmenu" @keydown="onKeydown">
    <slot />

    <span ref="point" data-slot="context-menu-anchor" :class="$style.contextMenuAnchor" />

    <MenuContent
      ref="menu"
      v-model:open="open"
      :items="normalizedItems"
      :anchor="() => point"
      :initial-focus="initialFocus"
      side="right"
      align="start"
      :side-offset="2"
      :align-offset="-4"
      @close="open = false"
    />
  </span>
</template>

<style module>
.context-menu {
  display: contents;
}

.context-menu-anchor {
  pointer-events: none;

  position: fixed;

  width: 0;
  height: 0;
}
</style>
