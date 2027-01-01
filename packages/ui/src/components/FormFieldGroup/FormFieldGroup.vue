<script setup lang="ts">
export interface FormFieldGroupSlots {
  default(): any;
}

defineSlots<FormFieldGroupSlots>();
</script>

<template>
  <div data-slot="form-field-group" :class="$style.formFieldGroup">
    <slot />
  </div>
</template>

<style module>
.form-field-group {
  position: relative;

  display: inline-flex;

  > :not(:last-child) {
    margin-inline-end: -1px;
  }

  > :focus-visible,
  > :has(*:focus-visible) {
    z-index: 1;
  }

  /* First child */
  > :not(:only-child):first-child,
  > :not(:only-child):first-child
    :is(
      [data-slot="select-trigger"],
      [data-slot="input-number-input"],
      [data-slot="input-color-swatch"],
      [data-slot="button"]
    ) {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }

  /* Intermediate children */
  > :not(:last-child, :first-child),
  /* stylelint-disable-next-line no-descending-specificity */
  > :not(:last-child, :first-child) :is([data-slot="select-trigger"], [data-slot="input-number-input"], [data-slot="input-color-swatch"], [data-slot="button"]) {
    border-radius: 0;
  }

  /* Last child */
  > :not(:only-child):last-child,
  > :not(:only-child):last-child
    :is(
      [data-slot="select-trigger"],
      [data-slot="input-number-input"],
      [data-slot="input-color-swatch"],
      [data-slot="button"]
    ) {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }
}
</style>
