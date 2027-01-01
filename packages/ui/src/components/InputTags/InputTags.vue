<script setup lang="ts">
import { ref, useTemplateRef } from "vue";

import { useFormField } from "../../composables/useFormField.ts";
import { useLocale } from "../../composables/useLocale.ts";
import Button from "../Button/Button.vue";
import Input from "../Input/Input.vue";

export interface InputTagsProps {
  disabled?: boolean;
}

defineOptions({ inheritAttrs: false });

const modelValue = defineModel<string[]>({ default: () => [] });
const props = defineProps<InputTagsProps>();

const locale = useLocale();

const { id, disabled, ariaAttrs, validateField } = useFormField(props);

const inputRef = useTemplateRef("input");

const text = ref("");
const activeIndex = ref<number | null>(null);

function addTag(value: string) {
  modelValue.value = [...modelValue.value, value];
  validateField("change");
}

function removeTag(index: number) {
  modelValue.value = modelValue.value.filter((_, i) => i !== index);
  validateField("change");
}

function onKeydown(event: KeyboardEvent) {
  if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;

  if (event.key === "Enter") {
    activeIndex.value = null;

    // An empty `Enter` is not handled, so that it can still submit the surrounding form.
    const value = text.value.trim();
    if (value) {
      event.preventDefault();
      addTag(value);
      text.value = "";
    }

    return;
  }

  const count = modelValue.value.length;
  const active = activeIndex.value;

  if (active === null) {
    if (event.key === "Backspace" || event.key === "ArrowLeft") {
      const input = event.target as HTMLInputElement;
      if (count > 0 && !event.shiftKey && input.selectionStart === 0 && input.selectionEnd === 0) {
        event.preventDefault();
        activeIndex.value = count - 1;
      }
    }

    return;
  }

  switch (event.key) {
    case "ArrowLeft": {
      activeIndex.value = Math.max(active - 1, 0);
      break;
    }
    case "ArrowRight": {
      activeIndex.value = active + 1 < count ? active + 1 : null;
      break;
    }
    case "Home": {
      activeIndex.value = 0;
      break;
    }
    case "End": {
      activeIndex.value = count - 1;
      break;
    }
    case "Backspace": {
      removeTag(active);
      activeIndex.value = active > 0 ? active - 1 : null;
      break;
    }
    case "Delete": {
      removeTag(active);
      activeIndex.value = active < count - 1 ? active : null;
      break;
    }
    default: {
      return;
    }
  }

  event.preventDefault();
}

function onDelete(index: number) {
  removeTag(index);
  activeIndex.value = null;
  inputRef.value?.$el.focus();
}

function onFocusout(event: FocusEvent) {
  if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) validateField("blur");
}
</script>

<template>
  <div data-slot="input-tags" :class="$style.inputTags" @focusout="onFocusout">
    <Input
      :id="id"
      ref="input"
      v-model="text"
      v-bind="{ ...$attrs, ...ariaAttrs }"
      :disabled="disabled"
      @input="activeIndex = null"
      @keydown="onKeydown"
      @blur="activeIndex = null"
    />

    <ul v-if="modelValue.length > 0" data-slot="input-tags-list" :class="$style.inputTagsList">
      <li
        v-for="(tag, index) in modelValue"
        :key="index"
        data-slot="input-tags-item"
        :aria-current="index === activeIndex || undefined"
        :class="$style.inputTagsItem"
      >
        <span data-slot="input-tags-item-text">{{ tag }}</span>
        <Button
          square
          icon="close"
          color="neutral"
          variant="ghost"
          size="sm"
          tabindex="-1"
          :disabled="disabled"
          :aria-label="`${locale.messages.inputTags.deleteItem} ${tag}`"
          data-slot="input-tags-item-delete"
          :class="$style.inputTagsItemDelete"
          @click="onDelete(index)"
        />
      </li>
    </ul>
  </div>
</template>

<style module>
.input-tags {
  display: flex;
  flex-direction: column;
  gap: calc(var(--spacing) * 1);
}

.input-tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: calc(var(--spacing) * 1);
  align-items: center;

  margin: 0;
  padding: 0;

  list-style: none;
}

.input-tags-item {
  display: inline-flex;
  gap: calc(var(--spacing) * 1);
  align-items: center;
  justify-content: center;

  min-width: calc(var(--spacing) * 5);
  height: calc(var(--spacing) * 5);

  padding-inline: calc(var(--spacing) * 1);
  border-radius: var(--radius-sm);

  font-family: var(--font-sans);

  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--text-color-default);

  background-color: var(--background-color-default);
  box-shadow: inset 0 0 0 1px var(--border-color-accented);

  &[aria-current="true"] {
    box-shadow: inset 0 0 0 2px var(--color-primary);
  }

  .input-tags:has(input:disabled) & {
    opacity: 75%;
  }
}

.input-tags-item-delete {
  padding: 0 !important;
}
</style>
