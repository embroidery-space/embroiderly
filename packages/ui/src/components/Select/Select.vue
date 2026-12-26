<script setup lang="ts" generic="T extends SelectItem">
import { computed, ref, useId, useTemplateRef, watch } from "vue";
import type { ComponentExposed } from "vue-component-type-helpers";

import { useAnchoredPopover } from "../../composables/useAnchoredPopover.ts";
import { useFormField } from "../../composables/useFormField.ts";
import { useTypeahead } from "../../composables/useTypeahead.ts";
import Icon from "../Icon/Icon.vue";
import Listbox, { isGroupList } from "../Listbox/Listbox.vue";
import type { ListboxGroup } from "../Listbox/Listbox.vue";

export interface SelectItemObject {
  /** The label to display. */
  label?: string;
  /** The value of the item. */
  value?: string | number;

  /** An icon to display before the label. */
  icon?: string;
}

export type SelectItem = string | number | SelectItemObject;
export type SelectGroup<T extends SelectItem = SelectItem> = ListboxGroup<T>;

export interface SelectProps<T extends SelectItem = SelectItem> {
  /** The items to display in the select, either flat or in groups. */
  items?: T[] | SelectGroup<T>[];

  /** The placeholder text when no value is selected. */
  placeholder?: string;

  /**
   * The style variant of the select.
   * @default "subtle"
   */
  variant?: "subtle" | "outline";

  /** Whether the select is in a loading state. */
  loading?: boolean;
  /** Whether the select is disabled. */
  disabled?: boolean;
}

defineOptions({ inheritAttrs: false });

const modelValue = defineModel<string | number | undefined>();
const props = withDefaults(defineProps<SelectProps<T>>(), {
  variant: "subtle",
});

const { isTypeaheadKey } = useTypeahead();

const { id, labelId, disabled, ariaAttrs, validateField } = useFormField(props);

const contentId = useId();
const listboxId = useId();

const trigger = useTemplateRef<HTMLElement>("trigger");
const content = useTemplateRef<HTMLElement>("content");
const listbox = useTemplateRef<ComponentExposed<typeof Listbox>>("listbox");

const open = ref(false);

const selected = computed(() => {
  const items = props.items ?? [];
  const flatItems: SelectItem[] = isGroupList<T>(items) ? items.flatMap((group) => group.items) : items;
  return flatItems.map((item) => normalizeItem(item)).find((item) => item.value === modelValue.value);
});

function normalizeItem(item: SelectItem): SelectItemObject {
  if (typeof item === "string" || typeof item === "number") {
    return { label: String(item), value: item };
  }
  return item;
}

const { contentAttrs } = useAnchoredPopover({
  anchor: trigger,
  content,
  open,
  placement: { side: "bottom", align: "center", sideOffset: 4 },
  onShow,
});

// A key pressed on the closed trigger that the listbox handles once it is open.
let pendingEvent: KeyboardEvent | undefined;

function openWith(event?: KeyboardEvent) {
  if (disabled.value) return;

  pendingEvent = event;
  open.value = true;
}

function onShow() {
  listbox.value?.highlightSelected();
  if (pendingEvent) listbox.value?.handleKeydown(pendingEvent);
  pendingEvent = undefined;

  // Safari doesn't focus a button on click.
  trigger.value?.focus({ preventScroll: true });
}

function onUpdateModelValue(value: unknown) {
  modelValue.value = value as string | number;
  validateField("change");
}

// The content of a closed popup isn't rendered. It stays rendered until the exit transition ends.
const rendered = ref(false);
watch(open, (isOpen) => {
  if (isOpen) rendered.value = true;
});

// The content is rendered before the popup shows, so that the popup is positioned with its final size.
function onBeforeToggle(event: Event) {
  if ((event as ToggleEvent).newState === "open") rendered.value = true;
}

async function onToggle(event: Event) {
  if ((event as ToggleEvent).newState !== "closed") return;

  await Promise.allSettled(content.value?.getAnimations().map((animation) => animation.finished) ?? []);
  if (!open.value) rendered.value = false;
}

function onClosedKeydown(event: KeyboardEvent) {
  const { key } = event;

  if (key === "ArrowDown" || key === "ArrowUp" || key === "Enter" || key === " ") {
    event.preventDefault();
    openWith();
  } else if (key === "Home" || key === "End" || isTypeaheadKey(event)) {
    event.preventDefault();
    openWith(event);
  }
}

function onOpenKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") {
    // An ancestor that listens for `Escape`, such as a dialog, must not close too.
    event.preventDefault();
    event.stopPropagation();
    open.value = false;
  } else if (event.key === "Tab") {
    listbox.value?.selectHighlighted();
    open.value = false;
  } else {
    listbox.value?.handleKeydown(event);
  }
}

function onKeydown(event: KeyboardEvent) {
  if (disabled.value || event.isComposing) return;

  if (open.value) onOpenKeydown(event);
  else onClosedKeydown(event);
}
</script>

<template>
  <div data-slot="select" :class="[$style.select, $style[`variant-${variant}`]]">
    <button
      :id="id"
      ref="trigger"
      v-bind="{ ...$attrs, ...ariaAttrs }"
      type="button"
      role="combobox"
      :popovertarget="contentId"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="open ? listboxId : undefined"
      :aria-activedescendant="open ? listbox?.highlightedId : undefined"
      :aria-busy="loading || undefined"
      :disabled="disabled"
      data-slot="select-trigger"
      :class="$style.selectTrigger"
      @keydown="onKeydown"
      @keyup.space.prevent
      @blur="validateField('blur')"
    >
      <span v-if="selected" data-slot="select-value" :class="$style.selectValue">
        {{ selected.label }}
      </span>
      <span v-else data-slot="select-placeholder" :class="$style.selectPlaceholder">
        {{ placeholder }}
      </span>

      <Icon
        :name="loading ? 'loader-circle' : 'chevron-down'"
        aria-hidden="true"
        data-slot="select-trailing-icon"
        :class="[$style.selectTrailingIcon, loading && $style.loading]"
      />
    </button>

    <!--
      A press inside the popup must not move focus away from the trigger.
      It also stops here because the splitter's resize handles hit-test `mousedown` on `body` by coordinates and DOM order.
      That test doesn't know the top layer, so a press on an option over a handle would start a resize instead of a click.
    -->
    <div
      :id="contentId"
      ref="content"
      v-bind="contentAttrs"
      data-slot="select-content"
      :class="$style.selectContent"
      @beforetoggle="onBeforeToggle"
      @toggle="onToggle"
      @mousedown.stop.prevent
    >
      <Listbox
        v-if="rendered"
        :id="listboxId"
        ref="listbox"
        :model-value="modelValue as any"
        :items="props.items"
        selection-behavior="replace"
        highlight-on-hover
        tabindex="-1"
        :aria-labelledby="labelId ?? id"
        @update:model-value="onUpdateModelValue"
        @option-select="open = false"
      />
    </div>
  </div>
</template>

<style module>
.select {
  display: inline-flex;
  align-items: center;
}

.select-trigger {
  cursor: pointer;

  display: inline-flex;

  gap: calc(var(--spacing) * 1.5);
  align-items: center;
  justify-content: space-between;

  width: 100%;
  padding-block: calc(var(--spacing) * 1.5);
  padding-inline: calc(var(--spacing) * 2.5);
  border-width: 0;
  border-radius: var(--radius-md);

  font-size: var(--text-sm);
  text-align: start;

  appearance: none;

  transition-timing-function: var(--default-transition-timing-function);
  transition-duration: var(--default-transition-duration);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke;

  .variant-subtle > & {
    background-color: var(--background-color-elevated);
    box-shadow: inset 0 0 0 1px var(--border-color-accented);
  }

  .variant-outline > & {
    background-color: var(--background-color-default);
    box-shadow: inset 0 0 0 1px var(--border-color-accented);
  }

  &:focus {
    outline-style: none;
  }

  &:disabled {
    cursor: not-allowed;

    opacity: 75%;
  }

  .select > &:focus-visible {
    box-shadow: inset 0 0 0 2px var(--color-primary);
  }

  .select > &[aria-invalid="true"] {
    box-shadow: inset 0 0 0 2px var(--color-error);
  }
}

.select-value {
  overflow: hidden;

  text-overflow: ellipsis;
  white-space: nowrap;
}

.select-placeholder {
  overflow: hidden;

  color: var(--text-color-muted);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.select-trailing-icon {
  flex-shrink: 0;

  width: calc(var(--spacing) * 5);
  height: calc(var(--spacing) * 5);

  color: var(--text-color-muted);

  &.loading {
    animation: var(--animate-spin);
  }
}

.select-content {
  composes: popup from "../../styles/modules/popup.css";

  overflow: hidden;
  flex-direction: column;

  min-width: anchor-size(width);

  /* A height that depends on the available space would always fit, so the popup would never flip to the other side. */
  max-height: min(calc(var(--spacing) * 80), 45dvh);

  text-align: start;

  &:popover-open {
    display: flex;
  }

  & > [data-slot="listbox"] {
    border-radius: 0;

    box-shadow: none;
  }
}
</style>
