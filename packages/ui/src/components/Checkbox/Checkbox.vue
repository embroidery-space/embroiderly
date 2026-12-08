<script setup lang="ts">
import { useFormField } from "../../composables/useFormField.ts";
import Icon from "../Icon/Icon.vue";

export interface CheckboxProps {
  /** The label of the checkbox. */
  label?: string;
  /** The description of the checkbox. */
  description?: string;

  /** Whether the checkbox is disabled. */
  disabled?: boolean;
}

defineOptions({ inheritAttrs: false });

const modelValue = defineModel<boolean>();
const props = defineProps<CheckboxProps>();

const { id, disabled, descriptionId, ariaAttrs, validateField } = useFormField(props);
</script>

<template>
  <div data-slot="checkbox" :class="[$style.checkbox, { [$style.disabled]: disabled }]">
    <div data-slot="checkbox-control" :class="$style.checkboxControl">
      <input
        :id="id"
        v-model="modelValue"
        v-bind="{ ...$attrs, ...ariaAttrs }"
        type="checkbox"
        :disabled="disabled"
        data-slot="checkbox-input"
        :class="$style.checkboxInput"
        @change="validateField('change')"
        @blur="validateField('blur')"
      />
      <Icon name="check" data-slot="checkbox-icon" :class="$style.checkboxIcon" />
    </div>

    <div v-if="label || description" data-slot="checkbox-content" :class="$style.checkboxContent">
      <label v-if="label" :for="id" data-slot="checkbox-label" :class="$style.checkboxLabel">{{ label }}</label>
      <p v-if="description" :id="descriptionId" data-slot="checkbox-description" :class="$style.checkboxDescription">
        {{ description }}
      </p>
    </div>
  </div>
</template>

<style module>
.checkbox {
  position: relative;

  display: flex;
  align-items: flex-start;

  &.disabled {
    opacity: 75%;
  }
}

.checkbox-control {
  position: relative;

  display: flex;
  flex-shrink: 0;

  width: calc(var(--spacing) * 4);
  height: calc(var(--spacing) * 4);

  /* Centers the box on the first line of the label. */
  margin: calc(var(--spacing) * 0.5) 0;
}

.checkbox-input {
  width: 100%;
  height: 100%;
  margin: 0;

  border-radius: var(--radius-sm);

  appearance: none;

  box-shadow: inset 0 0 0 1px var(--border-color-accented);

  &:checked {
    background-color: var(--color-primary);
    box-shadow: none;
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &:disabled {
    cursor: not-allowed;
  }

  &:not(:disabled):hover {
    cursor: pointer;
  }
}

.checkbox-icon {
  pointer-events: none;

  position: absolute;
  inset: 0;

  display: none;

  width: 100%;
  height: 100%;

  color: var(--text-color-inverted);

  .checkbox-input:checked + & {
    display: block;
  }
}

.checkbox-content {
  width: 100%;
  margin-inline-start: calc(var(--spacing) * 2);

  font-size: var(--text-sm);
}

.checkbox-label {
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

.checkbox-description {
  color: var(--text-color-muted);

  .disabled & {
    cursor: not-allowed;
  }
}
</style>
