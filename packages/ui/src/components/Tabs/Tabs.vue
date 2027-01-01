<script setup lang="ts" generic="T extends TabsItem">
import { computed, useId, useTemplateRef, watch } from "vue";

import { useRovingFocus } from "../../composables/useRovingFocus.ts";

export interface TabsItem {
  label?: string;
  value?: string | number;
  slot?: string;
}

export interface TabsProps<T extends TabsItem = TabsItem> {
  /** The items to display as tabs. An item without a `value` gets its index as a string. */
  items?: T[];

  /**
   * The orientation of the tabs.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";

  /**
   * Whether a tab is selected as soon as it gets focus (`automatic`), or only on click, `Enter`, or `Space` (`manual`).
   * @default "automatic"
   */
  activationMode?: "automatic" | "manual";

  /**
   * Whether to render tab content panels.
   * @default true
   */
  content?: boolean;
}

export interface TabsSlots<T extends TabsItem = TabsItem> {
  leading?(props: { item: T; index: number }): any;
  default?(props: { item: T; index: number }): any;
  trailing?(props: { item: T; index: number }): any;
  content?(props: { item: T; index: number }): any;
  [key: string]: ((props: { item: T; index: number }) => any) | undefined;
}

const modelValue = defineModel<string | number>({ default: "0" });
const props = withDefaults(defineProps<TabsProps<T>>(), {
  orientation: "horizontal",
  activationMode: "automatic",
  content: true,
});
const slots = defineSlots<TabsSlots<T>>();

const id = useId();

const selectedIndex = computed(
  () => props.items?.findIndex((item, index) => (item.value ?? String(index)) === modelValue.value) ?? -1,
);

const list = useTemplateRef("list");
const { current, getTabindex, onFocusin, onKeydown } = useRovingFocus({
  items: () => Array.from(list.value?.querySelectorAll<HTMLElement>(':scope > [role="tab"]') ?? []),
  orientation: () => props.orientation,
});

/** The tab that `Tab` moves to: the selected one, or the first one. */
const entryIndex = computed(() => Math.max(selectedIndex.value, 0));

function resetTabStop() {
  current.value = entryIndex.value;
}
watch([entryIndex, () => props.items?.length], resetTabStop, { immediate: true });

function onTabFocus(item: T, index: number) {
  if (props.activationMode === "automatic") modelValue.value = item.value ?? String(index);
}

function onFocusout(event: FocusEvent) {
  if (!list.value?.contains(event.relatedTarget as Node | null)) resetTabStop();
}
</script>

<template>
  <div data-slot="tabs" :class="[$style.tabs, $style[`orientation-${orientation}`]]">
    <div
      ref="list"
      role="tablist"
      :aria-orientation="orientation"
      data-slot="tabs-list"
      :class="$style.tabsList"
      @focusin="onFocusin"
      @focusout="onFocusout"
      @keydown="onKeydown"
    >
      <div v-if="selectedIndex !== -1" aria-hidden="true" data-slot="tabs-indicator" :class="$style.tabsIndicator" />

      <button
        v-for="(item, index) in items"
        :id="`${id}-tab-${index}`"
        :key="item.value ?? index"
        type="button"
        role="tab"
        :aria-selected="index === selectedIndex"
        :aria-controls="content ? `${id}-panel-${index}` : undefined"
        :tabindex="getTabindex(index)"
        data-slot="tabs-tab"
        :class="$style.tabsTab"
        @click="modelValue = item.value ?? String(index)"
        @focus="onTabFocus(item, index)"
      >
        <slot name="leading" :item="item" :index="index" />

        <span v-if="item.label || !!slots.default" data-slot="tabs-label" :class="$style.tabsLabel">
          <slot :item="item" :index="index">{{ item.label }}</slot>
        </span>

        <slot name="trailing" :item="item" :index="index" />
      </button>
    </div>

    <template v-if="content">
      <div
        v-for="(item, index) in items"
        :id="`${id}-panel-${index}`"
        :key="item.value ?? index"
        role="tabpanel"
        :aria-labelledby="`${id}-tab-${index}`"
        :hidden="index !== selectedIndex"
        tabindex="0"
        data-slot="tabs-panel"
        :class="$style.tabsPanel"
      >
        <slot
          v-if="index === selectedIndex"
          :name="(item.slot || 'content') as keyof TabsSlots"
          :item="item"
          :index="index"
        />
      </div>
    </template>
  </div>
</template>

<style module>
.tabs {
  display: flex;
  gap: calc(var(--spacing) * 2);

  &.orientation-horizontal {
    flex-direction: column;
  }
}

.tabs-list {
  position: relative;

  overflow: auto;
  display: flex;
  flex-shrink: 0;
  align-items: center;

  padding: calc(var(--spacing) * 1);
  border-radius: var(--radius-lg);

  background-color: var(--background-color-accented);

  .orientation-vertical > & {
    flex-direction: column;
  }
}

.tabs-indicator {
  pointer-events: none;

  position: absolute;
  top: anchor(top);
  left: anchor(left);
  position-anchor: --tabs-selected;

  width: anchor-size(width);
  height: anchor-size(height);
  border-radius: var(--radius-md);

  background-color: var(--background-color-inverted);
  box-shadow: var(--shadow-xs);

  /* Engines that can't animate `anchor()` move the indicator at once. */
  transition-timing-function: var(--default-transition-timing-function);
  transition-duration: 200ms;
  transition-property: top, left, width, height;
}

.tabs-tab {
  cursor: pointer;

  position: relative;

  display: inline-flex;
  flex-shrink: 0;
  gap: calc(var(--spacing) * 1.5);
  align-items: center;

  padding-block: calc(var(--spacing) * 1.5);
  padding-inline: calc(var(--spacing) * 2.5);
  border-radius: var(--radius-md);

  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--text-color-muted);

  &:focus-visible {
    outline: 2px solid var(--border-color-inverted);
  }

  &[aria-selected="true"] {
    anchor-name: --tabs-selected;

    color: var(--text-color-inverted);
  }

  .orientation-vertical > * > & {
    width: 100%;
  }
}

.tabs-label {
  overflow: hidden;

  text-overflow: ellipsis;
  white-space: nowrap;
}

.tabs-panel {
  width: 100%;

  &:focus-visible {
    outline-style: none;
  }
}
</style>
