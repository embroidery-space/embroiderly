<script lang="ts">
const LONG_PRESS_DELAY = 500;

/** The arrow key that opens a menu on each side of the toggle. */
const OPEN_KEYS = { top: "ArrowUp", right: "ArrowRight", bottom: "ArrowDown", left: "ArrowLeft" } as const;
</script>

<script setup lang="ts" generic="T extends SplitToggleItem">
import { unrefElement } from "@vueuse/core";
import { computed, onScopeDispose, ref, shallowRef, toRaw, useTemplateRef, watch } from "vue";

import { useLocale } from "../../composables/useLocale.ts";
import Button from "../Button/Button.vue";
import DropdownMenu from "../DropdownMenu/DropdownMenu.vue";
import type { DropdownMenuItem, DropdownMenuProps } from "../DropdownMenu/DropdownMenu.vue";
import Icon from "../Icon/Icon.vue";
import Tooltip from "../Tooltip/Tooltip.vue";
import type { TooltipProps } from "../Tooltip/Tooltip.vue";

export interface SplitToggleItem {
  /** The icon to display. */
  icon: string;
  /** The label of the item. */
  label: string;
  /** The value of the item. */
  value: unknown;
  /** Keyboard shortcut that selects the item. It is also displayed in the tooltip and the menu. */
  shortcut?: string;
}

export interface SplitToggleProps<T extends SplitToggleItem = SplitToggleItem> extends Pick<
  TooltipProps,
  "delayDuration"
> {
  /** The variants of the toggle. A single item renders without the menu. */
  items: T[];

  /**
   * The menu placement against the toggle.
   * @default { side: "bottom", align: "center" }
   */
  dropdownOptions?: DropdownMenuProps["content"];

  /** Additional options for the tooltip. */
  tooltipOptions?: Pick<TooltipProps, "side">;

  /** Whether the toggle is disabled. */
  disabled?: boolean;
}

const modelValue = defineModel<unknown>();
const props = defineProps<SplitToggleProps<T>>();

const locale = useLocale();

const button = useTemplateRef("button");
const buttonElement = computed(() => unrefElement(button) as HTMLElement | undefined);

const open = ref(false);
// The value, not the item, so that new `items` (for example, in another language) replace the displayed label.
const lastValue = shallowRef(props.items[0]!.value);

const currentItem = computed<T>(() => {
  const findItem = (target: unknown) => props.items.find(({ value }) => value === target);
  return findItem(toRaw(modelValue.value)) ?? findItem(lastValue.value) ?? props.items[0]!;
});
const pressed = computed(() => currentItem.value.value === toRaw(modelValue.value));
const hasMenu = computed(() => props.items.length > 1);
const menuItems = computed<DropdownMenuItem[]>(() =>
  props.items.map((item) => ({
    type: "radio",
    icon: item.icon,
    label: item.label,
    shortcut: item.shortcut,
    checked: item === currentItem.value,
    onSelect: () => select(item.value),
  })),
);

watch(
  () => toRaw(modelValue.value),
  (value) => {
    if (props.items.some((item) => item.value === value)) lastValue.value = value;
  },
  { immediate: true },
);

function select(value: unknown) {
  modelValue.value = value;
  open.value = false;
}

function showMenu() {
  if (!props.disabled && hasMenu.value) open.value = true;
}

let timeout: ReturnType<typeof setTimeout> | undefined;
let longPressed = false;

function cancelLongPress() {
  clearTimeout(timeout);
}

function onPointerdown(event: PointerEvent) {
  longPressed = false;
  if (event.button !== 0 || !hasMenu.value) return;

  timeout = setTimeout(() => {
    longPressed = true;
    showMenu();
  }, LONG_PRESS_DELAY);
}

// The release of a long press and of a right click is outside the menu, so the light dismiss closes the menu before this handler.
function onPointerup(event: PointerEvent) {
  cancelLongPress();
  if (longPressed || event.button === 2) showMenu();
}

function onClick(event: MouseEvent) {
  // A click from a key or from assistive technology has `detail` 0, and it never ends a long press.
  if (longPressed && event.detail !== 0) return;
  select(currentItem.value.value);
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== OPEN_KEYS[props.dropdownOptions?.side ?? "bottom"] || !hasMenu.value) return;
  event.preventDefault();
  showMenu();
}

onScopeDispose(cancelLongPress);
</script>

<template>
  <div data-slot="split-toggle" :class="$style.splitToggle">
    <Tooltip
      v-bind="tooltipOptions"
      :text="currentItem.label"
      :shortcut="currentItem.shortcut"
      :delay-duration="delayDuration"
      :disabled="disabled"
    >
      <Button
        ref="button"
        :icon="currentItem.icon"
        :variant="pressed ? 'soft' : 'ghost'"
        color="neutral"
        square
        :disabled="disabled"
        :aria-pressed="pressed"
        :aria-label="currentItem.label"
        data-slot="split-toggle-button"
        @click="onClick"
        @keydown="onKeydown"
        @pointerdown="onPointerdown"
        @pointerup="onPointerup"
        @pointerleave="cancelLongPress"
        @pointercancel="cancelLongPress"
        @contextmenu.prevent
      />
    </Tooltip>

    <!-- It renders for a single item too, because it registers the shortcuts of the items. -->
    <DropdownMenu
      v-model:open="open"
      :items="menuItems"
      :content="dropdownOptions"
      :reference="buttonElement"
      :disabled="disabled"
    >
      <button
        v-if="hasMenu"
        type="button"
        tabindex="-1"
        :disabled="disabled"
        :aria-label="locale.messages.splitToggle.menu.replace('{label}', currentItem.label)"
        data-toolbar-skip
        data-slot="split-toggle-menu-button"
        :class="$style.splitToggleMenuButton"
      >
        <Icon
          name="chevron-down"
          aria-hidden="true"
          data-slot="split-toggle-menu-button-icon"
          :class="$style.splitToggleMenuButtonIcon"
        />
      </button>
    </DropdownMenu>
  </div>
</template>

<style module>
.split-toggle {
  position: relative;

  display: inline-block;
}

.split-toggle-menu-button {
  position: absolute;
  right: 0;
  bottom: 0;

  width: calc(var(--spacing) * 2.5);
  height: calc(var(--spacing) * 2.5);

  padding: 0;
  border-style: none;
  border-radius: var(--radius-sm);

  &:disabled {
    cursor: not-allowed;

    opacity: 75%;
  }

  &:not(:disabled):hover {
    cursor: pointer;
  }
}

.split-toggle-menu-button-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  translate: -50% -50%;
  rotate: -45deg;

  width: calc(var(--spacing) * 2.5);
  height: calc(var(--spacing) * 2.5);
}
</style>
