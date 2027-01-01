<script setup lang="ts">
import { nextTick, ref, useTemplateRef, watch } from "vue";

import { useLocale } from "../../composables/useLocale.ts";

export interface EditableProps {
  /** The text shown while the value is empty. */
  placeholder?: string;

  /** Whether the editable is disabled. */
  disabled?: boolean;
}

export interface EditableEmits {
  /** Emitted when the edit is submitted with a changed value. */
  submit: [value: string];
}

const modelValue = defineModel<string>();
const props = defineProps<EditableProps>();
const emit = defineEmits<EditableEmits>();

const locale = useLocale();

const preview = useTemplateRef("preview");
const input = useTemplateRef("input");

const editing = ref(false);

/**
 * The text of the input.
 * The preview shows it too, so a submitted value appears right away, before the parent passes it back.
 */
const draft = ref(modelValue.value ?? "");
watch(modelValue, (value) => {
  if (!editing.value) draft.value = value ?? "";
});

async function startEditing() {
  if (editing.value || props.disabled) return;

  editing.value = true;
  await nextTick();

  input.value?.focus();
  input.value?.select();
}

async function stopEditing(restoreFocus: boolean) {
  editing.value = false;
  if (!restoreFocus) return;

  await nextTick();

  preview.value?.focus();
}

function submit(restoreFocus: boolean) {
  const value = draft.value;
  const changed = value !== (modelValue.value ?? "");

  void stopEditing(restoreFocus);

  if (!changed) return;

  modelValue.value = value;
  emit("submit", value);
}

function cancel(restoreFocus: boolean) {
  draft.value = modelValue.value ?? "";
  void stopEditing(restoreFocus);
}

function onInputKeydown(event: KeyboardEvent) {
  if (event.isComposing) return;
  if (event.key === "Enter") {
    event.preventDefault();
    submit(true);
  } else if (event.key === "Escape") {
    event.preventDefault();
    cancel(true);
  }
}

function onInputBlur() {
  if (editing.value) submit(false);
}
</script>

<template>
  <span data-slot="editable" :class="$style.editable">
    <span
      v-show="!editing"
      ref="preview"
      :tabindex="disabled ? undefined : 0"
      data-slot="editable-preview"
      :class="$style.editablePreview"
      @dblclick="startEditing"
      @keydown.f2.prevent="startEditing"
    >
      {{ draft || placeholder }}
    </span>

    <!-- Stop keydown event propagation so parent components (e.g. Tree) don't intercept cursor movement and typing. -->
    <input
      v-show="editing"
      ref="input"
      v-model="draft"
      type="text"
      :placeholder="placeholder"
      :disabled="disabled"
      :aria-label="locale.messages.editable.input"
      data-slot="editable-input"
      :class="$style.editableInput"
      @keydown.stop="onInputKeydown"
      @blur="onInputBlur"
    />
  </span>
</template>

<style module>
.editable {
  display: inline-flex;
  align-items: center;

  min-width: 0;

  color: var(--text-color-default);

  &:has(input:disabled) {
    cursor: not-allowed;

    opacity: 50%;
  }
}

.editable-preview {
  cursor: text;

  overflow: hidden;
  display: block;
  flex: 1;

  min-width: 0;
  border-radius: var(--radius-sm);

  color: inherit;
  text-overflow: ellipsis;
  white-space: nowrap;

  outline-style: none;

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 1px;
  }

  .editable:has(input:placeholder-shown) & {
    color: var(--text-color-dimmed);
  }
}

.editable-input {
  display: block;
  flex: 1;

  width: 100%;
  min-width: 0;
  max-width: 100%;

  color: inherit;

  background-color: transparent;
  outline-style: none;

  &::placeholder {
    color: var(--text-color-dimmed);
  }
}
</style>
