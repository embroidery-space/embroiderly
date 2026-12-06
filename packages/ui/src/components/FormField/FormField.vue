<script setup lang="ts">
import { computed, inject, provide, ref, useId } from "vue";

import { formContextKey, formFieldKey, inputIdKey } from "../../composables/useFormField.ts";
import type { FormFieldContext } from "../../composables/useFormField.ts";

export interface FormFieldProps {
  /** The name of the field in the form state. Used to match the validation errors of `Form`. */
  name?: string;

  /** The label text for the field. */
  label?: string;
  /** A description shown below the label. */
  description?: string;
  /** Help text shown below the control. Replaced by the error message. */
  help?: string;
  /** A hint shown next to the label. */
  hint?: string;
}

export interface FormFieldSlots {
  default(): any;
}

const props = defineProps<FormFieldProps>();
defineSlots<FormFieldSlots>();

const form = inject(formContextKey, undefined);

// Keep the initial ID for ARIA attributes, since `RadioGroup`-like controls unset `id`.
const ariaId = useId();
const id = ref<string | undefined>(ariaId);

const error = computed(() => {
  if (!form || !props.name) return undefined;
  return form.errors.value.find((formError) => formError.name === props.name)?.message;
});

provide(inputIdKey, id);
provide(
  formFieldKey,
  computed<FormFieldContext>(() => ({
    name: props.name,
    ariaId,
    labelId: props.label ? `${ariaId}-label` : undefined,
    error: error.value,
    hint: props.hint,
    description: props.description,
    help: props.help,
  })),
);
</script>

<template>
  <div data-slot="form-field" :class="$style.formField">
    <div v-if="label || description" data-slot="form-field-header">
      <div v-if="label" data-slot="form-field-label-row" :class="$style.formFieldLabelRow">
        <label :id="`${ariaId}-label`" :for="id" data-slot="form-field-label" :class="$style.formFieldLabel">
          {{ label }}
        </label>
        <span v-if="hint" :id="`${ariaId}-hint`" data-slot="form-field-hint" :class="$style.formFieldHint">
          {{ hint }}
        </span>
      </div>

      <p
        v-if="description"
        :id="`${ariaId}-description`"
        data-slot="form-field-description"
        :class="$style.formFieldDescription"
      >
        {{ description }}
      </p>
    </div>

    <div data-slot="form-field-content" :class="[(label || description) && $style.formFieldContent]">
      <slot />

      <p v-if="error" :id="`${ariaId}-error`" data-slot="form-field-error" :class="$style.formFieldError">
        {{ error }}
      </p>
      <p v-else-if="help" :id="`${ariaId}-help`" data-slot="form-field-help" :class="$style.formFieldHelp">
        {{ help }}
      </p>
    </div>
  </div>
</template>

<style module>
.form-field {
  width: 100%;

  font-size: var(--text-sm);

  /* Stretches the control. */
  > [data-slot="form-field-content"] > :first-child {
    width: 100%;
  }
}

.form-field-label-row {
  display: flex;
  gap: calc(var(--spacing) * 1);
  align-items: center;
  justify-content: space-between;
}

.form-field-label {
  display: block;

  font-weight: 500;
  color: var(--text-color-default);
}

.form-field-hint {
  color: var(--text-color-muted);
}

.form-field-description {
  color: var(--text-color-muted);
}

.form-field-content {
  margin-top: calc(var(--spacing) * 1);
}

.form-field-help {
  margin-top: calc(var(--spacing) * 1);

  color: var(--text-color-muted);
}

.form-field-error {
  margin-top: calc(var(--spacing) * 1);

  color: var(--color-error);
}
</style>
