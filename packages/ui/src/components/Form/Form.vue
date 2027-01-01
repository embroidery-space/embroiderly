<script setup lang="ts" generic="S extends StandardSchemaV1">
import type { StandardSchemaV1 } from "@standard-schema/spec";
import { getDotPath as getIssueDotPath } from "@standard-schema/utils";
import { computed, provide, ref } from "vue";

import { formContextKey } from "../../composables/useFormField.ts";
import type { FormError } from "../../composables/useFormField.ts";

export interface FormSubmitEvent<T> extends SubmitEvent {
  /** The validated (and transformed by the schema) form state. */
  data: T;
}

export interface FormProps<S extends StandardSchemaV1> {
  /** The reactive state of the form. Bind controls to it using `v-model`. */
  state: Record<string, any>;
  /** The schema used to validate the state. */
  schema: S;

  /** Whether all controls in the form are disabled. */
  disabled?: boolean;

  /**
   * Called when the form is submitted and its state is valid.
   * The form is `loading` until the returned promise settles.
   */
  onSubmit?: (event: FormSubmitEvent<StandardSchemaV1.InferOutput<S>>) => void | Promise<void>;
}

export interface FormSlots {
  default(props: { errors: FormError[]; loading: boolean }): any;
}

const props = defineProps<FormProps<S>>();
defineSlots<FormSlots>();

const errors = ref<FormError[]>([]);
const loading = ref(false);

/** Identifies the latest full validation, so that stale field validations are ignored. */
let epoch = 0;
const fieldRuns = new Map<string, number>();

type ValidationResult =
  | { success: true; data: StandardSchemaV1.InferOutput<S>; errors: [] }
  | { success: false; errors: FormError[] };

async function runSchema(): Promise<ValidationResult> {
  const result = await props.schema["~standard"].validate(props.state);
  if (!result.issues) return { success: true, data: result.value, errors: [] };

  const issues: FormError[] = [];
  for (const issue of result.issues) {
    issues.push({ name: getIssueDotPath(issue) ?? "", message: issue.message });
  }
  return { success: false, errors: issues };
}

/** Validates the whole state and replaces all errors. */
async function validate(): Promise<ValidationResult> {
  const currentEpoch = ++epoch;

  const result = await runSchema();
  if (currentEpoch !== epoch) return result;

  errors.value = result.errors;

  return result;
}

/** Validates the whole state, but updates only the errors of the given field. */
async function validateField(name: string) {
  const currentEpoch = epoch;
  const run = (fieldRuns.get(name) ?? 0) + 1;
  fieldRuns.set(name, run);

  const result = await runSchema();
  if (currentEpoch !== epoch || fieldRuns.get(name) !== run) return;

  errors.value = [
    ...errors.value.filter((error) => error.name !== name),
    ...result.errors.filter((error) => error.name === name),
  ];
}

async function handleSubmit(event: SubmitEvent) {
  if (loading.value) return;

  const result = await validate();
  if (!result.success) return;

  loading.value = true;
  try {
    await props.onSubmit?.(Object.assign(event, { data: result.data }));
  } finally {
    loading.value = false;
  }
}

provide(formContextKey, {
  errors,
  disabled: computed(() => !!props.disabled || loading.value),
  validateField,
});
</script>

<template>
  <form novalidate data-slot="root" @submit.prevent="handleSubmit">
    <slot :errors="errors" :loading="loading" />
  </form>
</template>
