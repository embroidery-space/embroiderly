<script setup lang="ts" generic="S extends StandardSchemaV1">
import type { StandardSchemaV1 } from "@standard-schema/spec";
import { getDotPath as getIssueDotPath } from "@standard-schema/utils";
import { nextTick, provide, ref, useTemplateRef } from "vue";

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
}

export interface FormEmits<T> {
  /** The form is submitted and its state is valid. */
  submit: [event: FormSubmitEvent<T>];
}

export interface FormSlots {
  default(): any;
}

const props = defineProps<FormProps<S>>();
const emit = defineEmits<FormEmits<StandardSchemaV1.InferOutput<S>>>();
defineSlots<FormSlots>();

const form = useTemplateRef<HTMLFormElement>("form");
const errors = ref<FormError[]>([]);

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

function focusFirstInvalid() {
  // A group of controls, such as radio buttons, is marked as a whole, so its first focusable element gets the focus.
  const focusable = ":is(input, select, textarea, button, [tabindex])";
  const selector = `[aria-invalid="true"]${focusable}, [aria-invalid="true"] ${focusable}`;
  form.value?.querySelector<HTMLElement>(selector)?.focus();
}

async function onSubmit(event: SubmitEvent) {
  const result = await validate();
  if (result.success) {
    emit("submit", Object.assign(event, { data: result.data }));
    return;
  }

  // The controls are marked as invalid on the next render.
  await nextTick();
  focusFirstInvalid();
}

provide(formContextKey, { errors, validateField });
</script>

<template>
  <form ref="form" novalidate data-slot="form" @submit.prevent="onSubmit">
    <slot />
  </form>
</template>
