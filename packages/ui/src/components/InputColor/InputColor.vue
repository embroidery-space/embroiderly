<script setup lang="ts">
import { ref, watch } from "vue";

import { useLocale } from "../../composables/useLocale.ts";
import { parseHex } from "../../utils/color.ts";
import Button from "../Button/Button.vue";
import ColorPicker from "../ColorPicker/ColorPicker.vue";
import FormFieldGroup from "../FormFieldGroup/FormFieldGroup.vue";
import Input from "../Input/Input.vue";
import type { InputProps } from "../Input/Input.vue";
import Popover from "../Popover/Popover.vue";

export type InputColorProps = Omit<InputProps, "defaultValue">;

defineOptions({ inheritAttrs: false });

/** The color as a HEX string without the hash. It only ever receives complete colors. */
const modelValue = defineModel<string>({ default: "FF0000" });
const props = defineProps<InputColorProps>();
const emit = defineEmits<{
  change: [value: string];
}>();

const locale = useLocale();

/** The text of the input, which can be an incomplete color while the user types. */
const draft = ref(`#${modelValue.value}`);

/** The color of the latest `change`, or of the latest update from the parent. */
let committedColor = modelValue.value;

watch(modelValue, (value) => {
  // `update` writes the draft before the model, so a match means that the value is our own.
  if (parseHex(draft.value.trim()) === value) return;

  committedColor = value;
  draft.value = `#${value}`;
});

function update(color: string) {
  draft.value = `#${color}`;
  modelValue.value = color;
}

function commit(color: string) {
  if (color === committedColor) return;

  committedColor = color;
  emit("change", color);
}

function onTextInput(value: string | undefined) {
  draft.value = value ?? "";

  // A three-digit color waits for `change`, because it is also the start of a six-digit one.
  const text = draft.value.trim();
  const color = parseHex(text);
  if (color && text.replace("#", "").length === 6) modelValue.value = color;
}

function onTextChange() {
  // An invalid text reverts to the latest complete color.
  const color = parseHex(draft.value.trim()) ?? modelValue.value;
  update(color);
  commit(color);
}

function onPickerInput(value: string) {
  update(value.slice(1));
}

function onPickerChange(value: string) {
  commit(value.slice(1));
}
</script>

<template>
  <FormFieldGroup data-slot="input-color">
    <Popover align="start">
      <Button
        square
        :aria-label="locale.messages.inputColor.picker"
        :disabled="disabled"
        :style="{ backgroundColor: `#${modelValue}` }"
        data-slot="input-color-swatch"
        :class="$style.inputColorSwatch"
      />
      <template #content>
        <ColorPicker
          :model-value="`#${modelValue}`"
          :disabled="disabled"
          data-slot="input-color-picker"
          :class="$style.inputColorPicker"
          @update:model-value="onPickerInput"
          @change="onPickerChange"
        />
      </template>
    </Popover>

    <Input
      v-bind="{ ...props, ...$attrs }"
      :model-value="draft"
      :maxlength="7"
      @update:model-value="onTextInput"
      @change="onTextChange"
    />
  </FormFieldGroup>
</template>

<style module>
.input-color-swatch {
  width: calc(var(--spacing) * 8);
  height: calc(var(--spacing) * 8);

  /* The popover wraps the swatch, so the group's overlap and focus rules don't reach it. */
  margin-inline-end: -1px;

  &:focus-visible {
    z-index: 1;
  }
}

.input-color-picker {
  padding: calc(var(--spacing) * 4);
}
</style>
