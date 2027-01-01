<script lang="ts">
const SUBMENU_OPEN_DELAY = 100;
const SUBMENU_SWITCH_DELAY = 300;
</script>

<script setup lang="ts">
import { computed, ref, useId, useTemplateRef, watch } from "vue";

import { useAnchoredPopover } from "../../composables/useAnchoredPopover.ts";
import type { PopoverAlign, PopoverPlacement, PopoverSide } from "../../composables/useAnchoredPopover.ts";
import { useHoverIntent } from "../../composables/useHoverIntent.ts";
import { useTypeahead } from "../../composables/useTypeahead.ts";
import { waitForAnimations } from "../../utils/animation.ts";
import { getLinkRel, isExternalHref } from "../../utils/link.ts";
import type { LinkTarget } from "../../utils/link.ts";
import { getListNavigationTarget, isListNavigationKey } from "../../utils/list-navigation.ts";
import { normalizeMenuItems } from "../../utils/menu.ts";
import { parseShortcutDisplay } from "../../utils/shortcut.ts";
import Icon from "../Icon/Icon.vue";
import Kbd from "../Kbd/Kbd.vue";

export interface MenuItem {
  type?: "separator" | "checkbox" | "radio" | "link";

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

interface MenuEntry {
  id: string;
  item: MenuItem;
}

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
const itemElements = new Map<string, HTMLElement>();
function setItemElement(id: string, element: unknown) {
  if (element instanceof HTMLElement) itemElements.set(id, element);
  else itemElements.delete(id);
}

// A closed menu renders no items, so that its hidden items don't add to the page's text and DOM size.
// The items stay rendered until the exit transition ends.
const rendered = ref(open.value);
watch(open, (isOpen) => {
  if (isOpen) rendered.value = true;
});

const groups = computed<MenuEntry[][]>(() =>
  props.items.map((group, groupIndex) =>
    group.map((item, index) => ({ id: `${props.id}-${groupIndex}-${index}`, item })),
  ),
);

// The state is tracked by ID, because the item objects are recreated whenever a computed `items` changes.
const highlightedId = ref<string | null>(null);

const openSubmenuId = ref<string | null>(null);
const submenuInitialFocus = ref<MenuInitialFocus>("none");

const typeahead = useTypeahead();
const hoverIntent = useHoverIntent();

let pendingSubmenuId: string | null | undefined;
watch(open, (isOpen) => {
  if (isOpen) return;

  highlightedId.value = null;
  openSubmenuId.value = null;

  hoverIntent.cancel();

  pendingSubmenuId = undefined;

  typeahead.reset();
});

function hasSubmenu(item: MenuItem) {
  return !!item.children?.length;
}

function getEnabledEntries() {
  return groups.value.flat().filter(({ item }) => item.type !== "separator" && !item.disabled);
}

function focusEntry(entry: MenuEntry | undefined) {
  const element = entry && itemElements.get(entry.id);
  if (!element) return;
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: "nearest" });
}

function applyInitialFocus(focus: MenuInitialFocus) {
  if (focus === "first") focusEntry(getEnabledEntries()[0]);
  else if (focus === "last") focusEntry(getEnabledEntries().at(-1));
  else if (focus === "content") content.value?.focus({ preventScroll: true });
}

function setSubmenu(id: string | null, focus: MenuInitialFocus) {
  hoverIntent.cancel();
  pendingSubmenuId = undefined;
  submenuInitialFocus.value = focus;

  if (id && openSubmenuId.value === id) {
    // The submenu is already open, so its `onShow` won't run again.
    if (focus === "first") {
      const submenu = document.querySelector(`#${CSS.escape(id)}`);
      submenu
        ?.querySelector<HTMLElement>(":scope > [role='group'] > [role^='menuitem']:not([aria-disabled='true'])")
        ?.focus();
    }
    return;
  }
  openSubmenuId.value = id;
}

function scheduleSubmenu(id: string | null) {
  if (openSubmenuId.value === id) {
    hoverIntent.cancel();
    pendingSubmenuId = undefined;
    return;
  }
  if (hoverIntent.isPending.value && pendingSubmenuId === id) return;

  pendingSubmenuId = id;
  hoverIntent.schedule(() => setSubmenu(id, "none"), openSubmenuId.value ? SUBMENU_SWITCH_DELAY : SUBMENU_OPEN_DELAY);
}

function onSubmenuPointerMove() {
  hoverIntent.cancel();
  pendingSubmenuId = undefined;
}

function onSubmenuUpdateOpen(id: string, isOpen: boolean) {
  if (isOpen) openSubmenuId.value = id;
  else if (openSubmenuId.value === id) openSubmenuId.value = null;
}

function onSubmenuNavigateOut(entry: MenuEntry, direction: "prev" | "next") {
  if (direction === "next") {
    emit("navigateOut", direction);
    return;
  }
  setSubmenu(null, "none");
  focusEntry(entry);
}

function onItemClick({ id, item }: MenuEntry, event: MouseEvent) {
  if (item.disabled) {
    event.preventDefault();
    return;
  }
  if (hasSubmenu(item)) {
    // A click from `Enter`/`Space` on a focused item has `detail` 0.
    setSubmenu(id, event.detail === 0 ? "first" : "none");
    return;
  }

  const selectEvent = new CustomEvent("select", { cancelable: true });
  item.onSelect?.(selectEvent);

  if (!selectEvent.defaultPrevented) emit("close");
}

function onItemPointerMove({ id, item }: MenuEntry, event: PointerEvent) {
  if (event.pointerType !== "mouse") return;

  const element = event.currentTarget as HTMLElement;
  if (!item.disabled && document.activeElement !== element) element.focus({ preventScroll: true });

  scheduleSubmenu(!item.disabled && hasSubmenu(item) ? id : null);
}

function onItemPointerLeave(event: PointerEvent) {
  if (event.pointerType !== "mouse") return;
  if (document.activeElement === event.currentTarget) content.value?.focus({ preventScroll: true });
}

function onFocusin(event: FocusEvent) {
  if (event.target === content.value) highlightedId.value = null;
}

function onFocusout(event: FocusEvent) {
  if (!content.value?.contains(event.relatedTarget as Node | null)) highlightedId.value = null;
}

function onKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement;
  // Keys pressed in a submenu bubble up through its parent menus.
  if (target.closest("[role='menu']") !== content.value) return;

  const entry = groups.value.flat().find(({ id }) => id === highlightedId.value);
  const handled = handleKey(event, entry);
  if (handled) event.stopPropagation();
}

function handleKey(event: KeyboardEvent, entry: MenuEntry | undefined) {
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

  if (entry && hasSubmenu(entry.item) && (key === "ArrowRight" || key === "Enter" || key === " ")) {
    event.preventDefault();
    setSubmenu(entry.id, "first");
    return true;
  }

  if (key === "ArrowLeft" || key === "ArrowRight") {
    event.preventDefault();
    emit("navigateOut", key === "ArrowLeft" ? "prev" : "next");
    return true;
  }

  if (key === "Enter" || key === " ") {
    event.preventDefault();
    if (entry) itemElements.get(entry.id)?.click();
    return true;
  }

  if (isListNavigationKey(key)) {
    event.preventDefault();
    if (openSubmenuId.value) setSubmenu(null, "none");
    focusEntry(getListNavigationTarget(key, getEnabledEntries(), entry));
    return true;
  }

  if (typeahead.isTypeaheadKey(event)) {
    focusEntry(typeahead.search(key, getEnabledEntries(), entry, ({ item }) => item.label ?? ""));
    return true;
  }

  return false;
}

async function onToggle(event: Event) {
  if ((event as ToggleEvent).newState !== "closed") return;

  await waitForAnimations(content.value);
  if (!open.value) rendered.value = false;
}
</script>

<template>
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
  >
    <template v-if="rendered">
      <div
        v-for="(group, groupIndex) in groups"
        :key="`group-${groupIndex}`"
        role="group"
        data-slot="menu-group"
        :class="$style.group"
      >
        <template v-for="entry in group" :key="entry.id">
          <div
            v-if="entry.item.type === 'separator'"
            role="separator"
            data-slot="menu-separator"
            :class="$style.separator"
          />

          <template v-else>
            <component
              :is="entry.item.type === 'link' ? 'a' : 'div'"
              :ref="(element: unknown) => setItemElement(entry.id, element)"
              :role="
                entry.item.type === 'checkbox' || entry.item.type === 'radio'
                  ? `menuitem${entry.item.type}`
                  : 'menuitem'
              "
              tabindex="-1"
              :aria-checked="
                entry.item.type === 'checkbox' || entry.item.type === 'radio' ? !!entry.item.checked : undefined
              "
              :aria-disabled="entry.item.disabled ? true : undefined"
              :aria-haspopup="hasSubmenu(entry.item) ? 'menu' : undefined"
              :aria-expanded="hasSubmenu(entry.item) ? openSubmenuId === entry.id : undefined"
              :aria-controls="hasSubmenu(entry.item) && openSubmenuId === entry.id ? entry.id : undefined"
              :href="entry.item.type === 'link' ? entry.item.href : undefined"
              :target="entry.item.type === 'link' ? entry.item.target : undefined"
              :rel="entry.item.type === 'link' ? getLinkRel(entry.item) : undefined"
              :data-highlighted="highlightedId === entry.id ? '' : undefined"
              data-slot="menu-item"
              :class="$style.item"
              @click="onItemClick(entry, $event)"
              @pointermove="onItemPointerMove(entry, $event)"
              @pointerleave="onItemPointerLeave"
              @focus="highlightedId = entry.id"
            >
              <Icon
                v-if="entry.item.loading"
                name="loader-circle"
                aria-hidden="true"
                data-slot="menu-item-leading-icon"
                :class="[$style.itemLeadingIcon, $style.loading]"
              />
              <Icon
                v-else-if="entry.item.icon"
                :name="entry.item.icon"
                aria-hidden="true"
                data-slot="menu-item-leading-icon"
                :class="$style.itemLeadingIcon"
              />

              <span v-if="entry.item.label" data-slot="menu-item-label" :class="$style.itemLabel">{{
                entry.item.label
              }}</span>

              <span v-if="entry.item.shortcut" data-slot="menu-item-kbd" :class="$style.itemKbd">
                <Kbd v-for="(key, i) in parseShortcutDisplay(entry.item.shortcut)" :key="i" :value="key" />
              </span>

              <!-- An unchecked radio item keeps the space of the check mark, so that the shortcuts of the group stay aligned. -->
              <Icon
                v-if="entry.item.type === 'radio' || (entry.item.type === 'checkbox' && entry.item.checked)"
                name="check"
                aria-hidden="true"
                data-slot="menu-item-trailing-icon"
                :class="[$style.itemTrailingIcon, !entry.item.checked && $style.unchecked]"
              />
              <Icon
                v-else-if="hasSubmenu(entry.item)"
                name="chevron-right"
                aria-hidden="true"
                data-slot="menu-item-trailing-icon"
                :class="$style.itemTrailingIcon"
              />
              <Icon
                v-else-if="entry.item.type === 'link' && isExternalHref(entry.item.href)"
                name="link-external"
                aria-hidden="true"
                data-slot="menu-item-trailing-icon"
                :class="$style.itemTrailingIcon"
              />
            </component>

            <!-- The submenu stays a DOM descendant of this menu, which makes the browser nest its popover in this one. -->
            <MenuContent
              v-if="hasSubmenu(entry.item)"
              :id="entry.id"
              :open="openSubmenuId === entry.id"
              :items="normalizeMenuItems(entry.item.children)"
              :anchor="() => itemElements.get(entry.id)"
              :return-focus="() => itemElements.get(entry.id)"
              :initial-focus="submenuInitialFocus"
              side="right"
              align="start"
              :align-offset="-4"
              @update:open="onSubmenuUpdateOpen(entry.id, $event)"
              @close="emit('close')"
              @navigate-out="onSubmenuNavigateOut(entry, $event)"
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
  composes: popup from "../../styles/modules/popup.css";

  overflow: hidden;

  min-width: calc(var(--spacing) * 32);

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

.item-trailing-icon.unchecked {
  visibility: hidden;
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
