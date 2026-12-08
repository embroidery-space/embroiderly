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
  <fieldset data-slot="root" :class="$style.root">
    <legend data-slot="legend" :class="$style.legend">{{ legend }}</legend>
    <slot />
  </fieldset>
</template>

<style module>
.root {
  margin-top: calc(var(--spacing) * 2);
  padding-top: calc(var(--spacing) * 2);
  padding-bottom: calc(var(--spacing) * 4);
  padding-inline: calc(var(--spacing) * 4);
  border: 1px solid var(--border-color-default);
  border-radius: var(--radius-md);
}

.legend {
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--text-color-default);
}
</style>
