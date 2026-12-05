<script setup lang="ts" generic="T extends BasePaletteItem, V">
import { Listbox } from "@embroiderly/ui";
import type { ListboxItemObject, ListboxProps } from "@embroiderly/ui";

import { insertNodeAt, removeNode, useSortable } from "@vueuse/integrations/useSortable";
import { isEqual } from "es-toolkit";
import { computed, nextTick, ref, watch, watchEffect, useTemplateRef } from "vue";

import { BasePaletteItem, PaletteSettings } from "~/lib/pattern/";

import PaletteListItem from "./PaletteListItem.vue";

interface PaletteListProps<T> extends Pick<
  ListboxProps,
  "disabled" | "multiple" | "filterInput" | "selectionBehavior"
> {
  options?: T[];
  optionValue?: (option: T) => V;

  draggable?: boolean;

  displaySettings: PaletteSettings;
}

const value = defineModel<V | V[]>({ required: true });
const filterValue = defineModel<string>("filterValue", { default: "" });

const props = defineProps<PaletteListProps<T>>();
const emits = defineEmits<{
  "option-dblclick": [
    {
      /** Original event */
      originalEvent: Event;
      /** Triggered palitem */
      palitem: T;
      /** Index of the palitem in the options array */
      palindex: number;
    },
  ];
  "option-contextmenu": [
    {
      /** Original event */
      originalEvent: Event;
      /** Triggered palitem */
      palitem: T;
      /** Index of the palitem in the options array */
      palindex: number;
    },
  ];
  reorder: [{ oldPosition: number; newPosition: number }];
}>();

type PalitemObject = ListboxItemObject & { palitem: T };

const items = computed<PalitemObject[]>(() => {
  if (!props.options) return [];
  return props.options.map((opt) => ({
    value: props.optionValue?.(opt) ?? (opt as unknown as V),
    palitem: opt,
  }));
});

const listboxContainer = useTemplateRef("listbox-container");
const listboxGroupEl = ref<HTMLElement | null>(null);

// Track both the listbox container and items to query the group element when either changes.
// Simple computed will not work in this case, as the `group` element is only appears when an internal listbox's computed over items is `true`.
watch(
  [listboxContainer, items],
  () => {
    const el = listboxContainer.value?.querySelector<HTMLElement>('[role="listbox"] [role="group"]') ?? null;
    if (listboxGroupEl.value !== el) listboxGroupEl.value = el;
  },
  { immediate: true },
);

const { option: setSortableOption } = useSortable(listboxGroupEl, [], {
  animation: 100,
  disabled: true, // Sortable is disabled by default.
  forceFallback: true, // Use custom implementation instead of built-in HTML5 features.
  avoidImplicitDeselect: true, // Don't deselect items on click outside.
  watchElement: true, // Watch for the the provided element, as it is rendered conditionally, so its ref isn't resolved on setup.
  onUpdate: ({ from, item, oldIndex, newIndex }) => {
    if (oldIndex === undefined || newIndex === undefined) return;

    // Restore original DOM positions so Vue can properly re-render the palette list.
    removeNode(item);
    insertNodeAt(from, item, oldIndex);

    nextTick(() => emits("reorder", { oldPosition: oldIndex, newPosition: newIndex }));
  },
});
watchEffect(() => {
  setSortableOption("disabled", !props.draggable || props.disabled);
});

function optionIsSelected(option: T) {
  const transformed = props.optionValue?.(option) ?? option;
  if (props.multiple && Array.isArray(value.value)) {
    return value.value.some((v) => isEqual(v, transformed));
  }
  return isEqual(value.value, transformed);
}

function handleOptionDoubleClick({ originalEvent, item }: { originalEvent: MouseEvent; item: PalitemObject["value"] }) {
  const palitem = items.value.find((i) => isEqual(i.value, item))?.palitem;
  if (!palitem) return;

  const palindex = props.options?.indexOf(palitem);
  if (palindex !== undefined && palindex !== -1) emits("option-dblclick", { originalEvent, palitem, palindex });
}

function handleOptionContextMenu({ originalEvent, item }: { originalEvent: MouseEvent; item: PalitemObject["value"] }) {
  const palitem = items.value.find((i) => isEqual(i.value, item))?.palitem;
  if (!palitem) return;

  const palindex = props.options?.indexOf(palitem);
  if (palindex !== undefined && palindex !== -1) emits("option-contextmenu", { originalEvent, palitem, palindex });
}
</script>

<template>
  <div ref="listbox-container" :class="$style.root">
    <div v-if="$slots.header" :class="$style.header">
      <slot name="header"></slot>
    </div>

    <!-- @vue-expect-error The `v-model` type is correct. Anyway, we use `dequal` for comparing items. -->
    <Listbox
      v-model="value"
      v-model:filter-value="filterValue"
      :items="items"
      :multiple="multiple"
      :disabled="disabled"
      :selection-behavior="selectionBehavior"
      :filter-input="filterInput"
      :empty-message="$t('palette-empty')"
      :style="{ '--palette-cols': displaySettings.columnsNumber }"
      :class="$style.listbox"
      @option-dblclick="handleOptionDoubleClick"
      @option-contextmenu="handleOptionContextMenu"
    >
      <template #option="{ item }">
        <slot
          name="option"
          v-bind="{
            option: item.palitem,
            selected: optionIsSelected(item.palitem),
            displaySettings,
          }"
        >
          <PaletteListItem
            :palette-item="item.palitem"
            :selected="optionIsSelected(item.palitem)"
            :display-settings="displaySettings"
          />
        </slot>
      </template>
    </Listbox>

    <div v-if="$slots.footer" :class="$style.footer">
      <slot name="footer"></slot>
    </div>
  </div>
</template>

<style module>
.root {
  display: flex;
  flex-direction: column;
  flex-grow: 1;

  min-height: 0;
}

.header {
  padding: calc(var(--spacing) * 1);
  border-bottom: 1px solid var(--border-color-default);
}

/* Outweighs the styles of `Listbox`. */
.listbox[data-slot="root"] {
  flex-grow: 1;

  border-radius: 0;

  box-shadow: none;

  /* The filter input. */
  > [data-slot="root"] {
    padding: calc(var(--spacing) * 1);
  }

  [data-slot="group"] {
    display: grid;
    grid-template-columns: repeat(var(--palette-cols), minmax(0, 1fr));
    gap: calc(var(--spacing) * 1);

    padding: calc(var(--spacing) * 1);
  }

  [data-slot="group"] > [data-slot="item"] {
    padding: 0;
    border-radius: 0;

    &[data-highlighted] {
      background-color: transparent;
    }
  }

  [data-slot="content"] > [data-slot="empty"] {
    font-size: var(--text-xs);
  }
}

.footer {
  padding-block: calc(var(--spacing) * 1);
  padding-inline: calc(var(--spacing) * 2);
  border-top: 1px solid var(--border-color-default);
}
</style>
