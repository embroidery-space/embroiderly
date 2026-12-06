<script setup lang="ts">
import { useFormField } from "../../composables/useFormField.ts";

export interface SwitchProps {
  /** The label of the switch. */
  label?: string;
  /** The description of the switch. */
  description?: string;

  /** Whether the switch is disabled. */
  disabled?: boolean;
}

defineOptions({ inheritAttrs: false });

const modelValue = defineModel<boolean>();
const props = defineProps<SwitchProps>();

const { id, disabled, descriptionId, ariaAttrs, validateField } = useFormField(props);
</script>

<template>
  <div data-slot="switch" :class="[$style.switch, { [$style.disabled]: disabled }]">
    <input
      :id="id"
      v-model="modelValue"
      v-bind="{ ...$attrs, ...ariaAttrs }"
      type="checkbox"
      role="switch"
      :disabled="disabled"
      data-slot="switch-input"
      :class="$style.switchInput"
      @change="validateField('change')"
      @blur="validateField('blur')"
    />

    <div v-if="label || description" data-slot="switch-content" :class="$style.switchContent">
      <label v-if="label" :for="id" data-slot="switch-label" :class="$style.switchLabel">{{ label }}</label>
      <p v-if="description" :id="descriptionId" data-slot="switch-description" :class="$style.switchDescription">
        {{ description }}
      </p>
    </div>
  </div>
</template>

<style module>
.switch {
  position: relative;

  display: flex;
  align-items: flex-start;

  &.disabled {
    opacity: 75%;
  }
}

.switch-input {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;

  width: calc(var(--spacing) * 9);
  height: calc(var(--spacing) * 5);
  margin: 0;

  border: 2px solid transparent;
  border-radius: calc(infinity * 1px);

  appearance: none;

  background-color: var(--background-color-accented);

  transition-timing-function: var(--default-transition-timing-function);
  transition-duration: 200ms;
  transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke;

  /* The thumb. */
  &::before {
    pointer-events: none;
    content: "";

    width: calc(var(--spacing) * 4);
    height: calc(var(--spacing) * 4);

    border-radius: calc(infinity * 1px);

    background-color: var(--background-color-default);
    box-shadow: var(--shadow-lg);

    transition-timing-function: var(--default-transition-timing-function);
    transition-duration: 200ms;
    transition-property: transform, translate, scale, rotate;
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &:checked {
    background-color: var(--color-primary);

    &::before {
      translate: calc(var(--spacing) * 4) 0;
    }
  }

  &:disabled {
    cursor: not-allowed;
  }

  &:not(:disabled):hover {
    cursor: pointer;
  }
}

.switch-content {
  width: 100%;
  margin-inline-start: calc(var(--spacing) * 2);

  font-size: var(--text-sm);
}

.switch-label {
  display: block;

  font-weight: 500;
  color: var(--text-color-default);

  &:hover {
    cursor: pointer;
  }

  .disabled & {
    cursor: not-allowed;
  }
}

.switch-description {
  color: var(--text-color-muted);

  .disabled & {
    cursor: not-allowed;
  }
}
</style>
