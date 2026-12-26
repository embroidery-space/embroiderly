<script setup lang="ts">
import { useFormField } from "../../composables/useFormField.ts";

export interface InputProps {
  /** The initial value, used when no `v-model` is bound. */
  defaultValue?: string;

  /**
   * The style variant of the input.
   * @default "subtle"
   */
  variant?: "subtle" | "outline";

  /** Whether the input is disabled. */
  disabled?: boolean;
}

defineOptions({ inheritAttrs: false });

const modelValue = defineModel<string>({ default: (props) => props.defaultValue ?? "" });
const props = withDefaults(defineProps<InputProps>(), {
  variant: "subtle",
});

const { id, disabled, ariaAttrs, validateField } = useFormField(props);
</script>

<template>
  <input
    :id="id"
    v-model="modelValue"
    v-bind="{ ...$attrs, ...ariaAttrs }"
    type="text"
    :disabled="disabled"
    data-slot="input"
    :class="[$style.input, $style[`variant-${variant}`]]"
    @blur="validateField('blur')"
    @change="validateField('change')"
  />
</template>

<style module>
.input {
  gap: calc(var(--spacing) * 1.5);

  width: 100%;

  padding-block: calc(var(--spacing) * 1.5);
  padding-inline: calc(var(--spacing) * 2.5);

  border-width: 0;
  border-radius: var(--radius-md);

  font-size: var(--text-sm);

  appearance: none;

  transition-timing-function: var(--default-transition-timing-function);
  transition-duration: var(--default-transition-duration);
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke;

  &.variant-subtle {
    background-color: var(--background-color-elevated);
    box-shadow: inset 0 0 0 1px var(--border-color-accented);
  }

  &.variant-outline {
    background-color: var(--background-color-default);
    box-shadow: inset 0 0 0 1px var(--border-color-accented);
  }

  &:focus {
    outline-style: none;
  }

  &:focus-visible {
    box-shadow: inset 0 0 0 2px var(--color-primary);
  }

  &:disabled {
    cursor: not-allowed;

    opacity: 75%;
  }

  &[aria-invalid="true"] {
    box-shadow: inset 0 0 0 2px var(--color-error);
  }
}
</style>
