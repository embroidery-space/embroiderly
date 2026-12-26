<script setup lang="ts" generic="T extends TreeItem">
import { createReusableTemplate } from "@vueuse/core";
import { computed, ref, useId, useTemplateRef } from "vue";

import { useRovingFocus } from "../../composables/useRovingFocus.ts";
import { useTypeahead } from "../../composables/useTypeahead.ts";
import Icon from "../Icon/Icon.vue";

export interface TreeItem {
  /** Display text. */
  label: string;
  /** Unique identifier; falls back to `label` if not provided. */
  value?: string | number;
  /** Leading icon. */
  icon?: string;

  /** Whether the item is disabled. */
  disabled?: boolean;
  /**
   * Whether the item can be selected.
   * Selecting an item that can't be selected selects its closest ancestor that can.
   * @default true
   */
  selectable?: boolean;

  /** Nested items. */
  children?: TreeItem[];
  /** Whether the item can be expanded even if `children` is empty. */
  nested?: boolean;
  /** Whether the item is expanded until the user toggles it. */
  defaultExpanded?: boolean;
}

export interface TreeProps<T extends TreeItem = TreeItem> {
  /** The items to display. */
  items?: T[];

  /** Whether the tree is disabled. */
  disabled?: boolean;

  /**
   * Whether the tree scrolls vertically when it overflows its container.
   * @default false
   */
  scroll?: boolean;
}

export interface TreeItemSlotProps<T extends TreeItem = TreeItem> {
  item: T;
  /** The depth of the item, starting from 1. */
  level: number;
  disabled: boolean;
}

export interface TreeSlots<T extends TreeItem = TreeItem> {
  "item-label"?(props: TreeItemSlotProps<T>): any;
  "item-trailing"?(props: TreeItemSlotProps<T>): any;
}

interface TreeEntry {
  id: string;
  key: string | number;
  item: T;
  level: number;
  position: number;
  setSize: number;
  disabled: boolean;
  selectable: boolean;
  expandable: boolean;
  parent: TreeEntry | undefined;
  children: TreeEntry[];
}

const modelValue = defineModel<string | number>();
const props = defineProps<TreeProps<T>>();
defineSlots<TreeSlots<T>>();

const [DefineEntries, ReuseEntries] = createReusableTemplate<{ entries: TreeEntry[] }>({ inheritAttrs: false });

const baseId = useId();
const root = useTemplateRef<HTMLElement>("root");

const typeahead = useTypeahead();
const rovingFocus = useRovingFocus({
  items: () => Array.from(root.value?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? []),
  orientation: "vertical",
  loop: false,
});

function createEntries(items: T[], parent?: TreeEntry): TreeEntry[] {
  return items.map((item, index) => {
    const entry: TreeEntry = {
      id: `${parent?.id ?? baseId}-${index}`,
      key: item.value ?? item.label,
      item,
      level: (parent?.level ?? 0) + 1,
      position: index + 1,
      setSize: items.length,
      disabled: !!(props.disabled || item.disabled),
      selectable: item.selectable ?? true,
      expandable: !!(item.children?.length || item.nested),
      parent,
      children: [],
    };
    entry.children = createEntries((item.children ?? []) as T[], entry);
    return entry;
  });
}

function getVisibleEntries(entries: TreeEntry[]): TreeEntry[] {
  return entries.flatMap((entry) => (isExpanded(entry) ? [entry, ...getVisibleEntries(entry.children)] : [entry]));
}

const rootEntries = computed(() => createEntries(props.items ?? []));
const visibleEntries = computed(() => getVisibleEntries(rootEntries.value));

/** The items that the user expanded or collapsed. The others follow their `defaultExpanded`. */
const toggledKeys = ref(new Map<string | number, boolean>());

function isExpanded({ key, item, expandable }: TreeEntry) {
  return expandable && (toggledKeys.value.get(key) ?? item.defaultExpanded ?? false);
}

function toggle(entry: TreeEntry) {
  if (entry.disabled || !entry.expandable) return;
  toggledKeys.value.set(entry.key, !isExpanded(entry));
}

/** Returns the item that selecting an item selects: the item itself, or its closest ancestor that can be selected. */
function getSelectionTarget(entry: TreeEntry): TreeEntry | undefined {
  if (entry.selectable) return entry;
  return entry.parent && getSelectionTarget(entry.parent);
}

function select(entry: TreeEntry) {
  if (entry.disabled) return;

  const target = getSelectionTarget(entry);
  if (target && !target.disabled) modelValue.value = target.key;
}

/** The item that the user last interacted with while the focus is in the tree. */
const activeKey = ref<string | number>();

/** The item that `Tab` moves to: the active one, the selected one, or the first one. */
const tabStop = computed(() => {
  const candidates = visibleEntries.value.filter(({ disabled }) => !disabled);
  return (
    candidates.find(({ key }) => key === activeKey.value) ??
    candidates.find(({ key }) => key === modelValue.value) ??
    candidates[0]
  );
});

function getElement(id: string) {
  return root.value?.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
}

function getLabelId(entry: TreeEntry) {
  return `${entry.id}-label`;
}

function findClosestEntry(target: EventTarget | null) {
  const element = (target as Element).closest('[role="treeitem"]');
  return visibleEntries.value.find(({ id }) => id === element?.id);
}

/**
 * Scrolls to the row of an item.
 * Focusing an item doesn't do it when the item is taller than the tree, because the item includes its expanded children.
 */
function scrollToRow(item: HTMLElement) {
  item.firstElementChild?.scrollIntoView({ block: "nearest" });
}

function focusEntry(entry: TreeEntry | undefined) {
  const element = entry && getElement(entry.id);
  if (!element) return;

  element.focus();
  scrollToRow(element);
}

function onClick(event: MouseEvent) {
  const entry = findClosestEntry(event.target);
  if (entry) select(entry);
}

function onFocusin(event: FocusEvent) {
  activeKey.value = findClosestEntry(event.target)?.key;
}

function onFocusout(event: FocusEvent) {
  if (!root.value?.contains(event.relatedTarget as Node | null)) activeKey.value = undefined;
}

function onKeydown(event: KeyboardEvent) {
  // The controls inside an item handle their own keys.
  const entry = visibleEntries.value.find(({ id }) => id === (event.target as HTMLElement).id);
  if (!entry) return;

  const navigated = rovingFocus.onKeydown(event);
  if (navigated) {
    scrollToRow(navigated);
    return;
  }

  if (typeahead.isTypeaheadKey(event)) {
    event.preventDefault();

    const candidates = visibleEntries.value.filter(({ disabled }) => !disabled);
    focusEntry(
      typeahead.search(event.key, candidates, entry, (item) => getElement(getLabelId(item))?.textContent ?? ""),
    );
    return;
  }

  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === "ArrowRight") {
    if (isExpanded(entry)) focusEntry(entry.children.find(({ disabled }) => !disabled));
    else toggle(entry);
  } else if (event.key === "ArrowLeft") {
    if (isExpanded(entry)) toggle(entry);
    else focusEntry(entry.parent);
  } else if (event.key === "Enter" || event.key === " ") {
    select(entry);
  } else return;

  event.preventDefault();
}
</script>

<template>
  <ul
    ref="root"
    role="tree"
    :aria-disabled="disabled || undefined"
    data-slot="tree"
    :class="[$style.tree, scroll && $style.scroll]"
    @click="onClick"
    @focusin="onFocusin"
    @focusout="onFocusout"
    @keydown="onKeydown"
  >
    <DefineEntries v-slot="{ entries }">
      <li
        v-for="entry in entries"
        :id="entry.id"
        :key="entry.key"
        role="treeitem"
        :aria-labelledby="getLabelId(entry)"
        :aria-level="entry.level"
        :aria-posinset="entry.position"
        :aria-setsize="entry.setSize"
        :aria-expanded="entry.expandable ? isExpanded(entry) : undefined"
        :aria-selected="entry.selectable ? entry.key === modelValue : undefined"
        :aria-disabled="entry.disabled || undefined"
        :tabindex="entry.disabled ? undefined : entry === tabStop ? 0 : -1"
        data-slot="tree-item"
        :class="$style.treeItem"
      >
        <div data-slot="tree-item-row" :class="[$style.treeItemRow, getSelectionTarget(entry) && $style.selectable]">
          <Icon
            v-if="entry.item.icon"
            :name="entry.item.icon"
            aria-hidden="true"
            data-slot="tree-item-icon"
            :class="$style.treeItemIcon"
          />

          <span
            :id="getLabelId(entry)"
            :title="entry.item.label"
            data-slot="tree-item-label"
            :class="$style.treeItemLabel"
          >
            <slot name="item-label" :item="entry.item" :level="entry.level" :disabled="entry.disabled">
              {{ entry.item.label }}
            </slot>
          </span>

          <!-- The chevron only serves the pointer: `aria-expanded` and the arrow keys cover the rest. -->
          <span
            v-if="entry.expandable"
            aria-hidden="true"
            data-slot="tree-item-chevron"
            :class="$style.treeItemChevron"
            @click.stop="toggle(entry)"
          >
            <Icon name="chevron-down" />
          </span>

          <slot name="item-trailing" :item="entry.item" :level="entry.level" :disabled="entry.disabled" />
        </div>

        <ul
          v-if="entry.children.length && isExpanded(entry)"
          role="group"
          data-slot="tree-item-children"
          :class="$style.treeItemChildren"
        >
          <ReuseEntries :entries="entry.children" />
        </ul>
      </li>
    </DefineEntries>

    <ReuseEntries :entries="rootEntries" />
  </ul>
</template>

<style module>
.tree {
  --tree-indent: 1.25rem;

  user-select: none;

  width: 100%;

  list-style-type: none;

  &.scroll {
    overflow-y: auto;
  }
}

.tree-item {
  outline-style: none;

  &:not(:last-child) {
    margin-block-end: calc(var(--spacing) * 0.5);
  }
}

.tree-item-row {
  cursor: default;

  display: flex;
  gap: calc(var(--spacing) * 1.5);
  align-items: center;

  padding-block: calc(var(--spacing) * 1.5);
  padding-inline: calc(var(--spacing) * 2.5);
  border-radius: var(--radius-md);

  font-size: var(--text-sm);

  color: var(--text-color-default);

  &.selectable {
    cursor: pointer;
  }

  .tree-item[aria-selected="true"] > & {
    background-color: var(--background-color-elevated);
  }

  .tree-item:focus-visible > & {
    outline: 2px solid var(--border-color-inverted);

    /* A scrolling tree clips an outline outside the row. */
    outline-offset: -2px;
  }

  .tree-item[aria-disabled="true"] > & {
    cursor: not-allowed;

    opacity: 75%;
  }

  .tree-item:not([aria-disabled="true"]) > &.selectable:hover {
    background-color: var(--background-color-elevated);
  }
}

.tree-item-icon {
  flex-shrink: 0;

  width: calc(var(--spacing) * 4);
  height: calc(var(--spacing) * 4);

  color: var(--text-color-muted);
}

.tree-item-label {
  overflow: hidden;
  flex: 1;

  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tree-item-chevron {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  width: calc(var(--spacing) * 4);
  height: calc(var(--spacing) * 4);

  transition-timing-function: var(--default-transition-timing-function);
  transition-duration: 200ms;
  transition-property: rotate;

  .tree-item[aria-expanded="true"] > * > & {
    rotate: 180deg;
  }

  & > svg {
    width: calc(var(--spacing) * 3);
    height: calc(var(--spacing) * 3);
  }
}

.tree-item-children {
  position: relative;

  margin-top: calc(var(--spacing) * 0.5);
  padding-inline-start: var(--tree-indent);

  list-style-type: none;

  &::before {
    pointer-events: none;
    content: "";

    position: absolute;
    inset-block: 0;
    left: calc(var(--tree-indent) * 0.75);

    width: 1px;

    background-color: var(--border-color-default);
  }
}
</style>
