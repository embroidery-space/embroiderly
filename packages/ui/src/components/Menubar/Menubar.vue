<script setup lang="ts">
import { computed, ref, useId } from "vue";
import type { ComponentPublicInstance } from "vue";

import { useRovingFocus } from "../../composables/useRovingFocus.ts";
import { useShortcuts, extractShortcuts } from "../../composables/useShortcuts.ts";
import { normalizeMenuItems } from "../../utils/menu.ts";
import Button from "../Button/Button.vue";
import MenuContent from "../Menu/MenuContent.vue";
import type { MenuInitialFocus, MenuItem, MenuItems } from "../Menu/MenuContent.vue";

export type MenubarItem = MenuItem;

export interface MenubarMenu {
  label: string;
  disabled?: boolean;
  hidden?: boolean;
  items: MenuItems;
}

export interface MenubarProps {
  menus?: MenubarMenu[];
}

type VisibleMenu = MenubarMenu & { id: string };

const props = defineProps<MenubarProps>();

const id = useId();
const visibleMenus = computed<VisibleMenu[]>(
  () =>
    props.menus
      ?.filter((menu) => !menu.hidden)
      .map((menu, index) => Object.assign({}, menu, { id: `${id}-${index}` })) ?? [],
);
useShortcuts(extractShortcuts(visibleMenus));

const triggers = new Map<string, HTMLElement>();
function setTrigger(label: string, instance: ComponentPublicInstance | null) {
  // A function ref receives `null` when its component unmounts.
  if (instance) triggers.set(label, instance.$el);
  else triggers.delete(label);
}

const {
  current: currentTriggerIndex,
  getTabindex,
  onFocusin: onMenubarFocusin,
  onKeydown: onMenubarKeydown,
} = useRovingFocus({
  items: () => visibleMenus.value.map((menu) => triggers.get(menu.label)).filter((element) => !!element),
  orientation: "horizontal",
});

const openLabel = ref<string | null>(null);
const initialFocus = ref<MenuInitialFocus>("content");
let openOnPointerdown = false;

function show(menu: VisibleMenu, focus: MenuInitialFocus) {
  initialFocus.value = focus;
  openLabel.value = menu.label;
  currentTriggerIndex.value = visibleMenus.value.indexOf(menu);
}

function onMenuContentUpdateOpen(menu: VisibleMenu, open: boolean) {
  if (open) openLabel.value = menu.label;
  // Opening another menu closes this one afterwards, and that must not clear the new open menu.
  else if (openLabel.value === menu.label) openLabel.value = null;
}

function onTriggerPointerdown(menu: VisibleMenu) {
  openOnPointerdown = openLabel.value === menu.label;
}

function onTriggerClick(menu: VisibleMenu, event: MouseEvent) {
  if (menu.disabled) return;

  // A click from `Enter`/`Space` has `detail` 0 and no `pointerdown` before it.
  const fromKeyboard = event.detail === 0;
  // The light dismiss may already have closed the menu on `pointerdown`, so the state at `pointerdown` decides whether the click closes the menu.
  const wasOpen = fromKeyboard ? openLabel.value === menu.label : openOnPointerdown;
  openOnPointerdown = false;

  if (wasOpen) openLabel.value = null;
  else show(menu, fromKeyboard ? "first" : "content");
}

function onTriggerPointerenter(menu: VisibleMenu, event: PointerEvent) {
  if (event.pointerType !== "mouse" || menu.disabled) return;
  if (openLabel.value !== null && openLabel.value !== menu.label) show(menu, "content");
}

function onTriggerKeydown(menu: VisibleMenu, event: KeyboardEvent) {
  if (menu.disabled || event.key !== "ArrowDown") return;
  event.preventDefault();
  show(menu, "first");
}

function onMenuContentNavigateOut(menu: VisibleMenu, direction: "prev" | "next") {
  const menus = visibleMenus.value.filter((candidate) => !candidate.disabled);
  const index = menus.indexOf(menu);
  const step = direction === "next" ? 1 : -1;
  const target = menus[(index + step + menus.length) % menus.length];
  if (target) show(target, "first");
}
</script>

<template>
  <div
    role="menubar"
    data-slot="menubar"
    :class="$style.menubar"
    @focusin="onMenubarFocusin"
    @keydown="onMenubarKeydown"
  >
    <template v-for="(menu, index) in visibleMenus" :key="menu.label">
      <Button
        :ref="(instance) => setTrigger(menu.label, instance as ComponentPublicInstance | null)"
        color="neutral"
        variant="ghost"
        :label="menu.label"
        :disabled="menu.disabled"
        role="menuitem"
        aria-haspopup="menu"
        :aria-expanded="openLabel === menu.label"
        :aria-controls="openLabel === menu.label ? menu.id : undefined"
        :tabindex="getTabindex(index)"
        data-slot="menubar-trigger"
        @pointerdown="onTriggerPointerdown(menu)"
        @click="onTriggerClick(menu, $event)"
        @pointerenter="onTriggerPointerenter(menu, $event)"
        @keydown="onTriggerKeydown(menu, $event)"
      />

      <MenuContent
        :id="menu.id"
        :open="openLabel === menu.label"
        :items="normalizeMenuItems(menu.items)"
        :anchor="() => triggers.get(menu.label)"
        :return-focus="() => triggers.get(menu.label)"
        :initial-focus="initialFocus"
        side="bottom"
        align="start"
        :side-offset="8"
        @update:open="onMenuContentUpdateOpen(menu, $event)"
        @close="openLabel = null"
        @navigate-out="onMenuContentNavigateOut(menu, $event)"
      />
    </template>
  </div>
</template>

<style module>
.menubar {
  display: flex;
  gap: calc(var(--spacing) * 1);
  align-items: center;
}
</style>
