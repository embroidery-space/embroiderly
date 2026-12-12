<script setup lang="ts">
export interface FormFieldSetProps {
  /** The legend text for the fieldset. */
  legend: string;
}

export interface FormFieldSetSlots {
  default(): any;
}

defineProps<FormFieldSetProps>();
defineSlots<FormFieldSetSlots>();
</script>

<template>
  <fieldset data-slot="form-field-set" :class="$style.formFieldSet">
    <legend data-slot="form-field-set-legend" :class="$style.formFieldSetLegend">{{ legend }}</legend>
    <slot />
  </fieldset>
</template>

<style module>
.form-field-set {
  margin-top: calc(var(--spacing) * 2);
  padding-top: calc(var(--spacing) * 2);
  padding-bottom: calc(var(--spacing) * 4);
  padding-inline: calc(var(--spacing) * 4);
  border: 1px solid var(--border-color-default);
  border-radius: var(--radius-md);
}

.form-field-set-legend {
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--text-color-default);
}
</style>
