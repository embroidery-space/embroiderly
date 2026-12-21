<script setup lang="ts">
import { ref, shallowRef, useId, useTemplateRef, watch } from "vue";

import { useAnchoredPopover } from "../../composables/useAnchoredPopover.ts";
import type { PopoverAlign, PopoverPlacement, PopoverSide } from "../../composables/useAnchoredPopover.ts";
import { useHoverIntent } from "../../composables/useHoverIntent.ts";
import { useTypeahead } from "../../composables/useTypeahead.ts";
import { getLinkRel, isExternalHref } from "../../utils/link.ts";
import type { LinkTarget } from "../../utils/link.ts";
import { getListNavigationTarget, isListNavigationKey } from "../../utils/list-navigation.ts";
import { normalizeMenuItems } from "../../utils/menu.ts";
import { parseShortcutDisplay } from "../../utils/shortcut.ts";
import Icon from "../Icon/Icon.vue";
import Kbd from "../Kbd/Kbd.vue";

import { SUBMENU_OPEN_DELAY, SUBMENU_SWITCH_DELAY } from "./constants.ts";

export interface MenuItem {
  type?: "separator" | "checkbox" | "link";

  label?: string;
  icon?: string;

  checked?: boolean;
  disabled?: boolean;
  loading?: boolean;

  children?: MenuItem[] | MenuItem[][];

  shortcut?: string;

  href?: string;
  target?: LinkTarget;

  onSelect?: (event: Event) => void;
}

export type MenuItems<T extends MenuItem = MenuItem> = T[] | T[][];

export interface MenuContentOptions {
  side?: PopoverSide;
  align?: PopoverAlign;
  alignOffset?: number;
}

/** What gets focus when a menu opens. Keyboard users get the first or last item; pointer users get the menu itself. */
export type MenuInitialFocus = "first" | "last" | "content" | "none";

type ElementGetter = () => HTMLElement | null | undefined;

interface MenuContentProps extends PopoverPlacement {
  items: MenuItem[][];

  id?: string;

  /** The element the menu is positioned against. */
  anchor: ElementGetter;
  /** The element that opens the menu. Defaults to the anchor. */
  invoker?: ElementGetter;
  /** The element that gets focus when the menu closes. Defaults to the element that had focus when the menu opened. */
  returnFocus?: ElementGetter;
  /** What gets focus when the menu opens. */
  initialFocus?: MenuInitialFocus;
}

interface MenuContentEmits {
  /** The menu and the menus it is nested in should close. */
  close: [];
  /** `ArrowLeft` (`"prev"`) or `ArrowRight` (`"next"`) was pressed on an item that doesn't open a submenu. */
  navigateOut: [direction: "prev" | "next"];
}

const open = defineModel<boolean>("open", { default: false });
const props = withDefaults(defineProps<MenuContentProps>(), {
  id: () => useId(),
  initialFocus: "content",
  side: "bottom",
  align: "center",
  sideOffset: 0,
  alignOffset: 0,
});
const emit = defineEmits<MenuContentEmits>();

const content = useTemplateRef<HTMLElement>("content");
const { contentAttrs } = useAnchoredPopover({
  anchor: () => props.anchor(),
  invoker: () => props.invoker?.() ?? props.anchor(),
  returnFocus: () => props.returnFocus?.(),
  content,
  open,
  placement: () => ({
    side: props.side,
    align: props.align,
    sideOffset: props.sideOffset,
    alignOffset: props.alignOffset,
  }),
  onShow: () => applyInitialFocus(props.initialFocus),
});

// Item elements aren't reactive, because inline function refs reset them to `null` on every render.
// A function ref also receives `null` when its element unmounts.
const itemElements = new Map<MenuItem, HTMLElement>();
function setItemElement(item: MenuItem, element: unknown) {
  if (element instanceof HTMLElement) itemElements.set(item, element);
  else itemElements.delete(item);
}

// A closed menu renders no items, so that its hidden items don't add to the page's text and DOM size.
// The items stay rendered until the exit transition ends.
const rendered = ref(open.value);
watch(open, (isOpen) => {
  if (isOpen) rendered.value = true;
});

const highlighted = shallowRef<MenuItem | null>(null);

const openSubmenu = shallowRef<MenuItem | null>(null);
const submenuInitialFocus = ref<MenuInitialFocus>("none");

const typeahead = useTypeahead();
const hoverIntent = useHoverIntent();

let pendingSubmenu: MenuItem | null | undefined;
watch(open, (isOpen) => {
  if (isOpen) return;

  highlighted.value = null;
  openSubmenu.value = null;

  hoverIntent.cancel();

  pendingSubmenu = undefined;

  typeahead.reset();
});

function hasSubmenu(item: MenuItem) {
  return !!item.children?.length;
}

function getSubmenuId(groupIndex: number, index: number) {
  return `${props.id}-${groupIndex}-${index}`;
}

function getEnabledItems() {
  return props.items.flat().filter((item) => item.type !== "separator" && !item.disabled);
}

function focusItem(item: MenuItem | undefined) {
  const element = item && itemElements.get(item);
  if (!element) return;
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: "nearest" });
}

function applyInitialFocus(focus: MenuInitialFocus) {
  if (focus === "first") focusItem(getEnabledItems()[0]);
  else if (focus === "last") focusItem(getEnabledItems().at(-1));
  else if (focus === "content") content.value?.focus({ preventScroll: true });
}

function setSubmenu(item: MenuItem | null, focus: MenuInitialFocus) {
  hoverIntent.cancel();
  pendingSubmenu = undefined;
  submenuInitialFocus.value = focus;

  if (item && openSubmenu.value === item) {
    // The submenu is already open, so its `onShow` won't run again.
    if (focus === "first") {
      const submenu = document.querySelector(`#${CSS.escape(findSubmenuId(item) ?? "")}`);
      submenu
        ?.querySelector<HTMLElement>(":scope > [role='group'] > [role^='menuitem']:not([aria-disabled='true'])")
        ?.focus();
    }
    return;
  }
  openSubmenu.value = item;
}

function findSubmenuId(item: MenuItem) {
  for (const [groupIndex, group] of props.items.entries()) {
    const index = group.indexOf(item);
    if (index !== -1) return getSubmenuId(groupIndex, index);
  }
  return undefined;
}

function scheduleSubmenu(target: MenuItem | null) {
  if (openSubmenu.value === target) {
    hoverIntent.cancel();
    pendingSubmenu = undefined;
    return;
  }
  if (hoverIntent.isPending.value && pendingSubmenu === target) return;

  pendingSubmenu = target;
  hoverIntent.schedule(() => setSubmenu(target, "none"), openSubmenu.value ? SUBMENU_SWITCH_DELAY : SUBMENU_OPEN_DELAY);
}

function onSubmenuPointerMove() {
  hoverIntent.cancel();
  pendingSubmenu = undefined;
}

function onSubmenuUpdateOpen(item: MenuItem, isOpen: boolean) {
  if (isOpen) openSubmenu.value = item;
  else if (openSubmenu.value === item) openSubmenu.value = null;
}

function onSubmenuNavigateOut(item: MenuItem, direction: "prev" | "next") {
  if (direction === "next") {
    emit("navigateOut", direction);
    return;
  }
  setSubmenu(null, "none");
  focusItem(item);
}

function onItemClick(item: MenuItem, event: MouseEvent) {
  if (item.disabled) {
    event.preventDefault();
    return;
  }
  if (hasSubmenu(item)) {
    // A click from `Enter`/`Space` on a focused item has `detail` 0.
    setSubmenu(item, event.detail === 0 ? "first" : "none");
    return;
  }

  const selectEvent = new CustomEvent("select", { cancelable: true });
  item.onSelect?.(selectEvent);

  if (!selectEvent.defaultPrevented) emit("close");
}

function onItemPointerMove(item: MenuItem, event: PointerEvent) {
  if (event.pointerType !== "mouse") return;

  const element = event.currentTarget as HTMLElement;
  if (!item.disabled && document.activeElement !== element) element.focus({ preventScroll: true });

  scheduleSubmenu(!item.disabled && hasSubmenu(item) ? item : null);
}

function onItemPointerLeave(event: PointerEvent) {
  if (event.pointerType !== "mouse") return;
  if (document.activeElement === event.currentTarget) content.value?.focus({ preventScroll: true });
}

function onFocusin(event: FocusEvent) {
  if (event.target === content.value) highlighted.value = null;
}

function onFocusout(event: FocusEvent) {
  if (!content.value?.contains(event.relatedTarget as Node | null)) highlighted.value = null;
}

function onKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement;
  // Keys pressed in a submenu bubble up through its parent menus.
  if (target.closest("[role='menu']") !== content.value) return;

  const item = highlighted.value ?? undefined;
  const handled = handleKey(event, item);
  if (handled) event.stopPropagation();
}

function handleKey(event: KeyboardEvent, item: MenuItem | undefined) {
  const { key } = event;

  if (key === "Escape") {
    event.preventDefault();
    emit("close");
    return true;
  }

  if (key === "Tab") {
    // Focus moves on to the next element in the page, and the menu closes after it.
    emit("close");
    return false;
  }

  if (item && hasSubmenu(item) && (key === "ArrowRight" || key === "Enter" || key === " ")) {
    event.preventDefault();
    setSubmenu(item, "first");
    return true;
  }

  if (key === "ArrowLeft" || key === "ArrowRight") {
    event.preventDefault();
    emit("navigateOut", key === "ArrowLeft" ? "prev" : "next");
    return true;
  }

  if (key === "Enter" || key === " ") {
    event.preventDefault();
    if (item) itemElements.get(item)?.click();
    return true;
  }

  if (isListNavigationKey(key)) {
    event.preventDefault();
    if (openSubmenu.value) setSubmenu(null, "none");
    focusItem(getListNavigationTarget(key, getEnabledItems(), item));
    return true;
  }

  if (typeahead.isTypeaheadKey(event)) {
    focusItem(typeahead.search(key, getEnabledItems(), item, (candidate) => candidate.label ?? ""));
    return true;
  }

  return false;
}

async function onToggle(event: Event) {
  if ((event as ToggleEvent).newState !== "closed") return;

  await Promise.allSettled(content.value?.getAnimations().map((animation) => animation.finished) ?? []);
  if (!open.value) rendered.value = false;
}
</script>

<template>
  <!--
    `mousedown` stops here because the splitter's resize handles hit-test `mousedown` on `body` by coordinates and DOM order.
    That test doesn't know the top layer, so a press on an item over a handle would start a resize instead of a click.
  -->
  <div
    :id="id"
    ref="content"
    v-bind="contentAttrs"
    role="menu"
    aria-orientation="vertical"
    tabindex="-1"
    data-slot="menu"
    :class="$style.menu"
    @keydown="onKeydown"
    @focusin="onFocusin"
    @focusout="onFocusout"
    @toggle="onToggle"
    @mousedown.stop
  >
    <template v-if="rendered">
      <div
        v-for="(group, groupIndex) in items"
        :key="`group-${groupIndex}`"
        role="group"
        data-slot="menu-group"
        :class="$style.group"
      >
        <template v-for="(item, index) in group" :key="`group-${groupIndex}-${index}`">
          <div v-if="item.type === 'separator'" role="separator" data-slot="menu-separator" :class="$style.separator" />

          <template v-else>
            <component
              :is="item.type === 'link' ? 'a' : 'div'"
              :ref="(element: unknown) => setItemElement(item, element)"
              :role="item.type === 'checkbox' ? 'menuitemcheckbox' : 'menuitem'"
              tabindex="-1"
              :aria-checked="item.type === 'checkbox' ? !!item.checked : undefined"
              :aria-disabled="item.disabled ? true : undefined"
              :aria-haspopup="hasSubmenu(item) ? 'menu' : undefined"
              :aria-expanded="hasSubmenu(item) ? openSubmenu === item : undefined"
              :aria-controls="hasSubmenu(item) && openSubmenu === item ? getSubmenuId(groupIndex, index) : undefined"
              :href="item.type === 'link' ? item.href : undefined"
              :target="item.type === 'link' ? item.target : undefined"
              :rel="item.type === 'link' ? getLinkRel(item) : undefined"
              :data-highlighted="highlighted === item ? '' : undefined"
              data-slot="menu-item"
              :class="$style.item"
              @click="onItemClick(item, $event)"
              @pointermove="onItemPointerMove(item, $event)"
              @pointerleave="onItemPointerLeave"
              @focus="highlighted = item"
            >
              <Icon
                v-if="item.loading"
                name="loader-circle"
                aria-hidden="true"
                data-slot="menu-item-leading-icon"
                :class="[$style.itemLeadingIcon, $style.loading]"
              />
              <Icon
                v-else-if="item.icon"
                :name="item.icon"
                aria-hidden="true"
                data-slot="menu-item-leading-icon"
                :class="$style.itemLeadingIcon"
              />

              <span v-if="item.label" data-slot="menu-item-label" :class="$style.itemLabel">{{ item.label }}</span>

              <span v-if="item.shortcut" data-slot="menu-item-kbd" :class="$style.itemKbd">
                <Kbd v-for="(key, i) in parseShortcutDisplay(item.shortcut)" :key="i" :value="key" />
              </span>

              <Icon
                v-if="item.type === 'checkbox' && item.checked"
                name="check"
                aria-hidden="true"
                data-slot="menu-item-trailing-icon"
                :class="$style.itemTrailingIcon"
              />
              <Icon
                v-else-if="hasSubmenu(item)"
                name="chevron-right"
                aria-hidden="true"
                data-slot="menu-item-trailing-icon"
                :class="$style.itemTrailingIcon"
              />
              <Icon
                v-else-if="item.type === 'link' && isExternalHref(item.href)"
                name="link-external"
                aria-hidden="true"
                data-slot="menu-item-trailing-icon"
                :class="$style.itemTrailingIcon"
              />
            </component>

            <!-- The submenu stays a DOM descendant of this menu, which makes the browser nest its popover in this one. -->
            <MenuContent
              v-if="hasSubmenu(item)"
              :id="getSubmenuId(groupIndex, index)"
              :open="openSubmenu === item"
              :items="normalizeMenuItems(item.children)"
              :anchor="() => itemElements.get(item)"
              :return-focus="() => itemElements.get(item)"
              :initial-focus="submenuInitialFocus"
              side="right"
              align="start"
              :align-offset="-4"
              @update:open="onSubmenuUpdateOpen(item, $event)"
              @close="emit('close')"
              @navigate-out="onSubmenuNavigateOut(item, $event)"
              @pointermove="onSubmenuPointerMove"
            />
          </template>
        </template>
      </div>
    </template>
  </div>
</template>

<style module>
.menu {
  scale: 0.95;

  overflow: hidden;

  min-width: calc(var(--spacing) * 32);
  padding: 0;
  border: none;
  border-radius: var(--radius-md);

  color: var(--text-color-default);

  opacity: 0%;
  background-color: var(--background-color-default);
  box-shadow:
    0 0 0 1px var(--border-color-default),
    var(--shadow-lg);

  transition-timing-function: var(--ease-in);
  transition-duration: 100ms;
  transition-property: opacity, scale, display, overlay;
  transition-behavior: allow-discrete;

  &:popover-open {
    scale: 1;

    opacity: 100%;

    transition-timing-function: var(--ease-out);

    @starting-style {
      scale: 0.95;

      opacity: 0%;
    }
  }

  &:focus {
    outline-style: none;
  }

  & > :not(:last-child) {
    border-bottom: 1px solid var(--border-color-default);
  }
}

.group {
  isolation: isolate;

  padding: calc(var(--spacing) * 1);
}

.separator {
  height: 1px;
  margin-block: calc(var(--spacing) * 1);
  margin-inline: calc(var(--spacing) * -1);

  background-color: var(--border-color-default);
}

.item {
  cursor: pointer;
  user-select: none;

  position: relative;

  display: flex;

  gap: calc(var(--spacing) * 1.5);
  align-items: center;

  width: 100%;

  padding: calc(var(--spacing) * 1.5);
  border-radius: var(--radius-sm);

  font-size: var(--text-sm);

  color: var(--text-color-default);
  text-decoration: none;

  outline-style: none;

  &::before {
    content: "";

    position: absolute;
    z-index: -1;
    inset: 1px;

    border-radius: var(--radius-md);
  }

  &[aria-disabled="true"] {
    cursor: not-allowed;

    opacity: 75%;
  }

  &[data-highlighted]::before,
  &[aria-expanded="true"]::before {
    background-color: color-mix(in oklab, var(--background-color-elevated) 50%, transparent);
  }
}

.item-leading-icon {
  flex-shrink: 0;

  width: calc(var(--spacing) * 5);
  height: calc(var(--spacing) * 5);

  color: var(--text-color-dimmed);

  .item[data-highlighted] & {
    color: var(--text-color-default);
  }

  &.loading {
    animation: var(--animate-spin);
  }
}

.item-label {
  overflow: hidden;
  flex: 1;

  min-width: 0;

  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-trailing-icon {
  flex-shrink: 0;

  width: calc(var(--spacing) * 5);
  height: calc(var(--spacing) * 5);

  margin-inline-start: auto;
}

.item-kbd {
  display: none;
  gap: calc(var(--spacing) * 0.5);
  align-items: center;

  margin-inline-start: auto;

  @media (width >= 64rem) {
    display: inline-flex;
  }
}
</style>
