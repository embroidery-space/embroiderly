<script setup lang="ts" generic="T extends RadioGroupItem">
import { computed, useId } from "vue";

import { useFormField } from "../../composables/useFormField.ts";

export type RadioGroupValue = string | number;

export type RadioGroupItem =
  | RadioGroupValue
  | {
      value: RadioGroupValue;
      label?: string;
      description?: string;
    };

export interface RadioGroupProps<T extends RadioGroupItem = RadioGroupItem> {
  /** The items to display in the radio group. */
  items?: T[];

  /**
   * The orientation of the radio group.
   * @default "vertical"
   */
  orientation?: "vertical" | "horizontal";

  /** Whether the radio group is disabled. */
  disabled?: boolean;
}

const modelValue = defineModel<RadioGroupValue>();
const props = withDefaults(defineProps<RadioGroupProps<T>>(), {
  orientation: "vertical",
});

const baseId = useId();
// The label of `FormField` can't point to a single radio, so it labels the whole group instead.
const { disabled, labelId, ariaAttrs, validateField } = useFormField(props, { bind: false });

const items = computed(() =>
  ((props.items ?? []) as RadioGroupItem[]).map((item, index) => {
    const id = `${baseId}-${index}`;
    const descriptionId = `${id}-description`;
    return typeof item === "object"
      ? { id, descriptionId, value: item.value, label: item.label, description: item.description }
      : { id, descriptionId, value: item, label: String(item), description: undefined };
  }),
);
</script>

<template>
  <div
    v-bind="ariaAttrs"
    role="radiogroup"
    :aria-labelledby="labelId"
    :aria-disabled="disabled"
    data-slot="root"
    :class="[$style.root, $style[`orientation-${orientation}`], { [$style.disabled]: disabled }]"
    @focusout="validateField('blur')"
  >
    <div v-for="item in items" :key="item.id" data-slot="item" :class="$style.item">
      <div data-slot="container" :class="$style.container">
        <input
          :id="item.id"
          v-model="modelValue"
          type="radio"
          :name="baseId"
          :value="item.value"
          :disabled="disabled"
          :aria-describedby="item.description ? item.descriptionId : undefined"
          data-slot="base"
          :class="$style.base"
          @change="validateField('change')"
        />
      </div>

      <div v-if="item.label || item.description" data-slot="wrapper" :class="$style.wrapper">
        <label v-if="item.label" :for="item.id" data-slot="label" :class="$style.label">{{ item.label }}</label>
        <p v-if="item.description" :id="item.descriptionId" data-slot="description" :class="$style.description">
          {{ item.description }}
        </p>
      </div>
    </div>
  </div>
</template>

<style module>
.root {
  position: relative;

  display: flex;
  align-items: flex-start;

  &.orientation-vertical {
    flex-direction: column;
  }

  &.orientation-horizontal {
    flex-direction: row;
    column-gap: calc(var(--spacing) * 2);
  }
}

.item {
  display: flex;
  align-items: flex-start;

  font-size: var(--text-sm);

  .disabled & {
    opacity: 75%;
  }
}

.container {
  display: flex;

  /* Centers the radio on the first line of the label. */
  margin: calc(var(--spacing) * 0.5) 0;
}

.base {
  flex-shrink: 0;

  width: calc(var(--spacing) * 4);
  height: calc(var(--spacing) * 4);
  margin: 0;

  border-radius: calc(infinity * 1px);

  appearance: none;

  box-shadow: inset 0 0 0 1px var(--border-color-accented);

  &:checked {
    background: radial-gradient(
      circle,
      var(--background-color-default) calc(var(--spacing) * 0.75),
      var(--color-primary) calc(var(--spacing) * 0.75)
    );
    box-shadow: none;
  }

  &:disabled {
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &:not(:disabled):hover {
    cursor: pointer;
  }
}

.wrapper {
  width: 100%;
  margin-inline-start: calc(var(--spacing) * 2);
}

.label {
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

.description {
  color: var(--text-color-muted);

  .disabled & {
    cursor: not-allowed;
  }
}
</style>
