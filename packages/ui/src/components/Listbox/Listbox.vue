<script lang="ts">
export interface ListboxGroup<T = ListboxItem> {
  /** The heading of the group. */
  label: string;
  /** The items of the group. */
  items: T[];
}

export function isGroupList<T>(items: T[] | ListboxGroup<T>[]): items is ListboxGroup<T>[] {
  const first = items[0];
  return typeof first === "object" && first !== null && "items" in first;
}
</script>

<script setup lang="ts" generic="T extends ListboxItem">
import { createReusableTemplate } from "@vueuse/core";
import { isEqual } from "es-toolkit";
import { computed, shallowRef, useId, useTemplateRef, watch } from "vue";

import { useFormField } from "../../composables/useFormField.ts";
import { useLocale } from "../../composables/useLocale.ts";
import { useTypeahead } from "../../composables/useTypeahead.ts";
import {
  getGridNavigationTarget,
  getListNavigationTarget,
  isGridNavigationKey,
  isListNavigationKey,
} from "../../utils/list-navigation.ts";
import { getNextSelection, getRange, isValueSelected } from "../../utils/selection.ts";
import type { SelectionBehavior } from "../../utils/selection.ts";
import Icon from "../Icon/Icon.vue";

export type ListboxItem = string | number | ListboxItemObject;
export interface ListboxItemObject {
  /** The label to display. */
  label?: string;
  /** The value of the item. Defaults to the item itself. */
  value?: any;

  /** An icon to display before the label. */
  icon?: string;

  [key: string]: any;
}

export interface ListboxProps<T extends ListboxItem = ListboxItem> {
  /** The items to display in the listbox, either flat or in groups. */
  items?: T[] | ListboxGroup<T>[];

  /**
   * Whether several options can be selected.
   * @default false
   */
  multiple?: boolean;
  /**
   * How a click changes the selection:
   * - `toggle`: a click adds or removes the option.
   * - `replace`: a click selects only the option.
   *   When `multiple` is set, Ctrl+Click toggles the option and Shift+Click selects a range.
   * @default "toggle"
   */
  selectionBehavior?: SelectionBehavior;

  /**
   * Lays the options out in a grid with this many columns.
   * In the grid layout, the arrow keys navigation is two dimensional. */
  columns?: number;

  /** Whether the listbox is disabled. */
  disabled?: boolean;

  /** The message to display when the listbox has no options. */
  emptyMessage?: string;

  /**
   * Whether the pointer moves the highlight.
   * @default false
   */
  highlightOnHover?: boolean;
}

export interface ListboxEmits<T extends ListboxItem = ListboxItem> {
  /** The user selected an option, even one that was selected already. */
  "option-select": [payload: { item: T }];
  /** An option was double-clicked. */
  "option-dblclick": [payload: { originalEvent: MouseEvent; item: T }];
  /** The context menu was requested on an option. */
  "option-contextmenu": [payload: { originalEvent: MouseEvent; item: T }];
  /** The highlight moved to an option. */
  "option-highlight": [payload: { item: T }];
}

export interface ListboxSlots {
  option?(props: { item: ListboxItemObject; selected: boolean }): any;
}

interface ListboxEntry {
  id: string;
  item: ListboxItemObject;
}

interface ListboxEntryGroup {
  labelId: string;
  label?: string;
  entries: ListboxEntry[];
}

const modelValue = defineModel<T | T[]>();
const props = withDefaults(defineProps<ListboxProps<T>>(), {
  multiple: false,
  selectionBehavior: "toggle",
});
const emit = defineEmits<ListboxEmits<T>>();
defineSlots<ListboxSlots>();

// The state of an option is passed as props, so that only the options whose state changes render again.
const [DefineOption, ReuseOption] = createReusableTemplate<{
  entry: ListboxEntry;
  selected: boolean;
  highlighted: boolean;
}>({ inheritAttrs: false });

const locale = useLocale();
const typeahead = useTypeahead();

const { disabled, labelId, ariaAttrs, validateField } = useFormField(props, { bind: false });

const baseId = useId();
const emptyMessageId = `${baseId}-empty`;

const root = useTemplateRef<HTMLElement>("root");

const groups = computed<ListboxEntryGroup[]>(() => {
  const items = props.items ?? [];
  const itemGroups = isGroupList<T>(items) ? items : [{ label: undefined, items }];
  return itemGroups.map((group, groupIndex) => ({
    labelId: `${baseId}-${groupIndex}`,
    label: group.label,
    entries: group.items.map((item, index) => ({ id: `${baseId}-${groupIndex}-${index}`, item: normalizeItem(item) })),
  }));
});
const options = computed(() => groups.value.flatMap((group) => group.entries));

function normalizeItem(item: T): ListboxItemObject {
  if (typeof item === "string" || typeof item === "number") {
    return { label: String(item), value: item };
  }
  const obj = item as ListboxItemObject;
  return obj.value === undefined ? { ...obj, value: item } : obj;
}

function getOptionElement(option: ListboxEntry) {
  return root.value?.querySelector<HTMLElement>(`#${CSS.escape(option.id)}`);
}

const selectedOptions = computed(
  () => new Set(options.value.filter(({ item }) => isValueSelected(modelValue.value, item.value))),
);

// The highlight and the range anchor are tracked by value, because the entries are recreated whenever `items` changes.
const highlightedValue = shallowRef<{ value: unknown } | null>(null);
const anchorValue = shallowRef<{ value: unknown } | null>(null);

const highlighted = computed(() => {
  const target = highlightedValue.value;
  return target ? options.value.find(({ item }) => isEqual(item.value, target.value)) : undefined;
});
watch(highlighted, (option) => {
  if (!option) highlightedValue.value = null;
});

function highlight(option: ListboxEntry, { scroll = true } = {}) {
  const changed = highlighted.value !== option;

  highlightedValue.value = { value: option.item.value };
  if (scroll) getOptionElement(option)?.scrollIntoView({ block: "nearest" });

  if (changed) emit("option-highlight", { item: option.item.value as T });
}

const isRangeSelectable = computed(() => props.multiple && props.selectionBehavior === "replace");

function selectRange(target: ListboxEntry, fallbackAnchor: ListboxEntry | undefined) {
  anchorValue.value ??= { value: (fallbackAnchor ?? target).item.value };

  const values = options.value.map(({ item }) => item.value);
  modelValue.value = getRange(values, anchorValue.value.value, target.item.value) as T[];
  validateField("change");
}

function select(option: ListboxEntry, { range = false, toggle = false, fallbackAnchor = highlighted.value } = {}) {
  if (disabled.value) return;

  if (isRangeSelectable.value && range) selectRange(option, fallbackAnchor);
  else {
    anchorValue.value = { value: option.item.value };
    modelValue.value = getNextSelection(modelValue.value, option.item.value, {
      multiple: props.multiple,
      behavior: props.selectionBehavior,
      toggle: isRangeSelectable.value && toggle,
    });
    validateField("change");
  }

  emit("option-select", { item: option.item.value as T });
}

function selectHighlighted() {
  if (highlighted.value) select(highlighted.value);
}

function navigate({ key, shiftKey }: KeyboardEvent) {
  const current = highlighted.value;
  const target = props.columns
    ? getGridNavigationTarget(key, options.value, current, { columns: props.columns })
    : getListNavigationTarget(key, options.value, current, { loop: false });
  if (!target || target === current) return;

  highlight(target);
  if (shiftKey && isRangeSelectable.value) selectRange(target, current);
}

// A press on an option focuses the listbox before the option's `click` arrives.
// Highlighting the selected option on that focus would emit `option-highlight` for an option the user didn't press and scroll it into view, so the focus handler leaves the highlight to the click while a pointer is down.
let isPointerDown = false;

function onListboxPointer(event: PointerEvent) {
  isPointerDown = event.type === "pointerdown";
}

function highlightSelected() {
  const target = options.value.find((option) => selectedOptions.value.has(option)) ?? options.value[0];
  if (target) highlight(target);
}

/** The value that was highlighted when the listbox lost focus. */
let previousHighlight: { value: unknown } | null = null;

function onListboxFocus() {
  if (isPointerDown || highlighted.value) return;

  const previous = options.value.find(({ item }) => previousHighlight && isEqual(item.value, previousHighlight.value));
  // Focus also returns after a context menu closes or the window is activated, and the list must keep its scroll position then.
  if (previous) highlight(previous, { scroll: false });
  else highlightSelected();
}

function onListboxKeydown(event: KeyboardEvent) {
  if (disabled.value) return;

  const isCtrl = event.ctrlKey || event.metaKey;

  if (props.columns ? isGridNavigationKey(event.key) : isListNavigationKey(event.key)) {
    event.preventDefault();
    navigate(event);
    return;
  }

  if (event.key === " " || (event.key === "Enter" && !isCtrl && !event.altKey)) {
    event.preventDefault();
    if (highlighted.value) select(highlighted.value, { range: event.shiftKey, toggle: isCtrl });
    return;
  }

  if (isCtrl && event.code === "KeyA" && props.multiple) {
    event.preventDefault();

    modelValue.value = options.value.map(({ item }) => item.value) as T[];
    validateField("change");

    return;
  }

  if (typeahead.isTypeaheadKey(event)) {
    event.preventDefault();

    const target = typeahead.search(
      event.key,
      options.value,
      highlighted.value,
      (option) => getOptionElement(option)?.textContent ?? "",
    );
    if (target) highlight(target);
  }
}

function onFocusout(event: FocusEvent) {
  if (root.value?.contains(event.relatedTarget as Node | null)) return;

  previousHighlight = highlightedValue.value;
  highlightedValue.value = null;
  validateField("blur");
}

function onOptionClick(option: ListboxEntry, event: MouseEvent) {
  if (disabled.value) return;

  const previous = highlighted.value;
  highlight(option, { scroll: false });
  select(option, { range: event.shiftKey, toggle: event.ctrlKey || event.metaKey, fallbackAnchor: previous });
}

function onOptionContextmenu(option: ListboxEntry, event: MouseEvent) {
  if (disabled.value) return;

  highlight(option, { scroll: false });
  emit("option-contextmenu", { originalEvent: event, item: option.item.value as T });
}

function onOptionPointermove(option: ListboxEntry) {
  if (props.highlightOnHover && !disabled.value) highlight(option, { scroll: false });
}

defineExpose({
  highlightedId: computed(() => highlighted.value?.id),
  /** Highlights the selected option, or the first one. */
  highlightSelected,
  selectHighlighted,
  /** Handles a key as if the listbox had focus. */
  handleKeydown: onListboxKeydown,
});
</script>

<template>
  <ul
    :id="`${baseId}-listbox`"
    ref="root"
    role="listbox"
    :tabindex="disabled ? undefined : 0"
    :aria-activedescendant="highlighted?.id"
    :aria-multiselectable="multiple || undefined"
    :aria-disabled="disabled || undefined"
    v-bind="ariaAttrs"
    :aria-labelledby="labelId"
    :aria-describedby="
      [ariaAttrs['aria-describedby'], options.length ? undefined : emptyMessageId].filter(Boolean).join(' ') ||
      undefined
    "
    data-slot="listbox"
    :class="[$style.listbox, columns && $style.layoutGrid]"
    @pointerdown="onListboxPointer"
    @pointerup="onListboxPointer"
    @pointercancel="onListboxPointer"
    @focus="onListboxFocus"
    @focusout="onFocusout"
    @keydown="onListboxKeydown"
  >
    <DefineOption v-slot="{ entry, selected, highlighted: isHighlighted }">
      <li
        :id="entry.id"
        role="option"
        :aria-selected="selected"
        :data-highlighted="isHighlighted ? '' : undefined"
        data-slot="listbox-option"
        :class="$style.listboxOption"
        @pointermove="onOptionPointermove(entry)"
        @click="onOptionClick(entry, $event)"
        @dblclick="!disabled && emit('option-dblclick', { originalEvent: $event, item: entry.item.value as T })"
        @contextmenu="onOptionContextmenu(entry, $event)"
      >
        <slot name="option" :item="entry.item" :selected="selected">
          <Icon
            v-if="entry.item.icon"
            :name="entry.item.icon"
            aria-hidden="true"
            data-slot="listbox-option-icon"
            :class="$style.listboxOptionIcon"
          />
          <span data-slot="listbox-option-label" :class="$style.listboxOptionLabel">
            {{ entry.item.label ?? String(entry.item.value) }}
          </span>
          <Icon
            v-if="selected"
            name="check"
            aria-hidden="true"
            data-slot="listbox-option-indicator"
            :class="$style.listboxOptionIndicator"
          />
        </slot>
      </li>
    </DefineOption>

    <li
      v-if="!options.length"
      :id="emptyMessageId"
      role="presentation"
      data-slot="listbox-empty"
      :class="$style.listboxEmpty"
    >
      {{ emptyMessage ?? locale.messages.listbox.empty }}
    </li>

    <template v-for="group in groups" :key="group.labelId">
      <li
        v-if="group.label !== undefined"
        role="group"
        :aria-labelledby="group.labelId"
        data-slot="listbox-group"
        :class="$style.listboxGroup"
      >
        <div :id="group.labelId" role="presentation" data-slot="listbox-group-label" :class="$style.listboxGroupLabel">
          {{ group.label }}
        </div>
        <ul role="presentation" data-slot="listbox-group-content" :class="$style.listboxGroupContent">
          <ReuseOption
            v-for="entry in group.entries"
            :key="entry.id"
            :entry="entry"
            :selected="selectedOptions.has(entry)"
            :highlighted="highlighted === entry"
          />
        </ul>
      </li>

      <template v-else>
        <ReuseOption
          v-for="entry in group.entries"
          :key="entry.id"
          :entry="entry"
          :selected="selectedOptions.has(entry)"
          :highlighted="highlighted === entry"
        />
      </template>
    </template>
  </ul>
</template>

<style module>
.listbox {
  overflow-y: auto;

  min-height: 0;
  margin: 0;
  padding: calc(var(--spacing) * 1);
  border-radius: var(--radius-md);

  list-style: none;

  outline-style: none;

  box-shadow: inset 0 0 0 1px var(--border-color-default);

  &[aria-disabled="true"] {
    cursor: not-allowed;

    opacity: 75%;
  }
}

.layout-grid {
  display: grid;
  grid-template-columns: repeat(v-bind("props.columns"), minmax(0, 1fr));
  gap: calc(var(--spacing) * 1);
  align-content: start;
}

.listbox-option {
  cursor: pointer;
  user-select: none;

  display: flex;

  gap: calc(var(--spacing) * 1.5);
  align-items: center;

  width: 100%;

  padding: calc(var(--spacing) * 1.5);
  border-radius: var(--radius-sm);

  font-size: var(--text-sm);

  color: var(--text-color-default);

  outline-style: none;

  &[data-highlighted] {
    background-color: var(--background-color-elevated);
  }
}

.listbox-option-icon {
  flex-shrink: 0;

  width: calc(var(--spacing) * 5);
  height: calc(var(--spacing) * 5);

  color: var(--text-color-dimmed);
}

.listbox-group + .listbox-group {
  border-top: 1px solid var(--border-color-default);
}

.listbox-group-content {
  margin: 0;
  padding: 0;

  list-style: none;
}

.listbox-group-label {
  padding: calc(var(--spacing) * 1.5);

  font-size: var(--text-sm);
  font-weight: 600;
}

.listbox-option-label {
  overflow: hidden;
  flex: 1;

  min-width: 0;

  text-overflow: ellipsis;
  white-space: nowrap;
}

.listbox-option-indicator {
  flex-shrink: 0;

  width: calc(var(--spacing) * 4);
  height: calc(var(--spacing) * 4);

  margin-inline-start: auto;

  color: var(--color-primary);
}

.listbox-empty {
  grid-column: 1 / -1;

  padding-block: calc(var(--spacing) * 1.5);

  font-size: var(--text-sm);
  color: var(--text-color-muted);
  text-align: center;
}
</style>
