<script setup lang="ts">
import { computed, ref, useId, useTemplateRef } from "vue";

import { usePopupTrigger } from "../../composables/usePopupTrigger.ts";
import { useShortcuts, extractShortcuts } from "../../composables/useShortcuts.ts";
import { normalizeMenuItems } from "../../utils/menu.ts";
import MenuContent from "../Menu/MenuContent.vue";
import type { MenuContentOptions, MenuInitialFocus, MenuItem, MenuItems } from "../Menu/MenuContent.vue";

export type DropdownMenuItem = MenuItem;

export interface DropdownMenuProps {
  items?: MenuItems;
  disabled?: boolean;

  /**
   * The menu placement against the trigger.
   * @default { side: "bottom", align: "center" }
   */
  content?: MenuContentOptions;

  /** An element to position the menu against instead of the trigger. */
  reference?: HTMLElement | null;
}

export interface DropdownMenuSlots {
  default(props: { open: boolean }): any;
}

const open = defineModel<boolean>("open", { default: false });
const props = defineProps<DropdownMenuProps>();
defineSlots<DropdownMenuSlots>();

const contentId = useId();
const root = useTemplateRef<HTMLElement>("root");

const trigger = usePopupTrigger(root, { contentId, open, role: "menu" });

const normalizedItems = computed(() => normalizeMenuItems(props.items));
useShortcuts(extractShortcuts(normalizedItems), () => ({ enabled: !props.disabled }));

const initialFocus = ref<MenuInitialFocus>("content");
let openOnPointerdown = false;

function isEventOnTrigger(event: Event) {
  return !!trigger.value?.contains(event.target as Node);
}

function show(focus: MenuInitialFocus) {
  initialFocus.value = focus;
  open.value = true;
}

function onPointerdown(event: PointerEvent) {
  if (isEventOnTrigger(event)) openOnPointerdown = open.value;
}

function onClick(event: MouseEvent) {
  if (props.disabled || !isEventOnTrigger(event)) return;

  // A click from `Enter`/`Space` has `detail` 0 and no `pointerdown` before it.
  const fromKeyboard = event.detail === 0;
  // The light dismiss closes the menu before the `click` event, so the state at `pointerdown` decides whether the click closes the menu.
  const wasOpen = fromKeyboard ? open.value : openOnPointerdown;
  openOnPointerdown = false;

  if (wasOpen) open.value = false;
  else show(fromKeyboard ? "first" : "content");
}

function onKeydown(event: KeyboardEvent) {
  if (props.disabled || !isEventOnTrigger(event) || event.key !== "ArrowDown") return;
  event.preventDefault();
  show("first");
}
</script>

<template>
  <span
    ref="root"
    data-slot="dropdown-menu"
    :class="$style.dropdownMenu"
    @pointerdown="onPointerdown"
    @click="onClick"
    @keydown="onKeydown"
  >
    <slot :open="open" />

    <MenuContent
      :id="contentId"
      v-model:open="open"
      :items="normalizedItems"
      :anchor="() => reference ?? trigger"
      :invoker="() => trigger"
      :return-focus="() => reference ?? trigger"
      :initial-focus="initialFocus"
      v-bind="content"
      :side-offset="8"
      @close="open = false"
    />
  </span>
</template>

<style module>
.dropdown-menu {
  display: contents;
}
</style>
