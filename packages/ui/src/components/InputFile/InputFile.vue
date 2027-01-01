<script setup lang="ts">
import { computed, useId, useTemplateRef } from "vue";

import { useFormField } from "../../composables/useFormField.ts";
import { useLocale } from "../../composables/useLocale.ts";
import Button from "../Button/Button.vue";
import FormFieldGroup from "../FormFieldGroup/FormFieldGroup.vue";
import Input from "../Input/Input.vue";

export interface InputFileProps {
  /**
   * The file name to show, e.g. of a file that was saved earlier.
   * @default The name of the selected file.
   */
  fileName?: string;

  /** The allowed file types, as a comma-separated list of extensions or MIME types. */
  accept?: string;

  /** Whether the file input is disabled. */
  disabled?: boolean;
}

const modelValue = defineModel<File>();
const props = defineProps<InputFileProps>();

const locale = useLocale();

// The inner `Input` doesn't talk to the form: this component does it instead.
const { id, labelId, disabled, ariaAttrs, validateField } = useFormField(props);

const buttonId = useId();
const buttonLabelledBy = computed(() => (labelId.value ? `${labelId.value} ${buttonId}` : undefined));

const nativeInput = useTemplateRef("native-input");

function onChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  modelValue.value = file;

  // Browsers don't fire `change` when the same file is selected again, unless the value is reset.
  input.value = "";

  validateField("change");
}
</script>

<template>
  <FormFieldGroup data-slot="input-file">
    <Button
      :id="buttonId"
      :label="locale.messages.filePicker.chooseFile"
      :disabled="disabled"
      :aria-labelledby="buttonLabelledBy"
      :aria-describedby="ariaAttrs['aria-describedby']"
      @click="nativeInput?.click()"
    />

    <!-- Keep this hidden input between other elements, so that they receive correct border radius. -->
    <input ref="native-input" type="file" :accept="accept" :disabled="disabled" hidden @change="onChange" />

    <Input :id="id" v-bind="ariaAttrs" readonly :model-value="fileName ?? modelValue?.name" :disabled="disabled" />
  </FormFieldGroup>
</template>
