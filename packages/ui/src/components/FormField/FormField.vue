<script setup lang="ts">
import { Label } from "reka-ui";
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
  default(props: { error: string | undefined }): any;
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
  <div data-slot="root" :class="$style.root">
    <div v-if="label || description" data-slot="wrapper">
      <div v-if="label" data-slot="label-wrapper" :class="$style.labelWrapper">
        <Label :id="`${ariaId}-label`" :for="id" data-slot="label" :class="$style.label">
          {{ label }}
        </Label>
        <span v-if="hint" :id="`${ariaId}-hint`" data-slot="hint" :class="$style.hint">
          {{ hint }}
        </span>
      </div>

      <p v-if="description" :id="`${ariaId}-description`" data-slot="description" :class="$style.description">
        {{ description }}
      </p>
    </div>

    <div :class="[(label || description) && $style.container]" data-slot="container">
      <slot :error="error" />

      <p v-if="error" :id="`${ariaId}-error`" data-slot="error" :class="$style.error">
        {{ error }}
      </p>
      <p v-else-if="help" :id="`${ariaId}-help`" data-slot="help" :class="$style.help">
        {{ help }}
      </p>
    </div>
  </div>
</template>

<style module>
.root {
  width: 100%;

  font-size: var(--text-sm);

  /* Stretches the control. */
  > [data-slot="container"] > :first-child {
    width: 100%;
  }
}

.label-wrapper {
  display: flex;
  gap: calc(var(--spacing) * 1);
  align-items: center;
  justify-content: space-between;
}

.label {
  display: block;

  font-weight: 500;
  color: var(--text-color-default);
}

.hint {
  color: var(--text-color-muted);
}

.description {
  color: var(--text-color-muted);
}

.container {
  margin-top: calc(var(--spacing) * 1);
}

.help {
  margin-top: calc(var(--spacing) * 1);

  color: var(--text-color-muted);
}

.error {
  margin-top: calc(var(--spacing) * 1);

  color: var(--color-error);
}
</style>
