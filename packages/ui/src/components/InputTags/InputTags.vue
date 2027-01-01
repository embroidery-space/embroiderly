<script setup lang="ts">
import type { TagsInputRootProps } from "reka-ui";
import { TagsInput } from "reka-ui/namespaced";

import { Button } from "..";
import { useFormField } from "../../composables/useFormField.ts";
import { useLocale } from "../../composables/useLocale.ts";
import Input from "../Input/Input.vue";

export type InputTagsProps = Omit<TagsInputRootProps, "modelValue">;

const modelValue = defineModel<string[] | null>();
const props = defineProps<InputTagsProps>();

const locale = useLocale();

const { id, disabled, ariaAttrs, validateField } = useFormField(props);
</script>

<template>
  <TagsInput.Root
    v-model="modelValue"
    v-bind="{ ...props, id, disabled }"
    data-slot="root"
    :class="$style.root"
    @update:model-value="validateField('change')"
    @focusout="validateField('blur')"
  >
    <TagsInput.Input :as="Input" v-bind="ariaAttrs" data-slot="input" />

    <TagsInput.Item v-for="item in modelValue" :key="item" :value="item" data-slot="item" :class="[$style.item]">
      <TagsInput.ItemText data-slot="item-text" />
      <TagsInput.ItemDelete as-child data-slot="item-delete">
        <Button
          square
          icon="close"
          color="neutral"
          variant="ghost"
          size="sm"
          :aria-label="locale.messages.inputTags.deleteItem"
        />
      </TagsInput.ItemDelete>
    </TagsInput.Item>
  </TagsInput.Root>
</template>

<style module>
.root {
  display: flex;
  flex-wrap: wrap;
  gap: calc(var(--spacing) * 1);
  align-items: center;

  & > :first-child {
    width: 100%;
  }
}

.item {
  display: inline-flex;
  gap: calc(var(--spacing) * 1);
  align-items: center;
  justify-content: center;

  min-width: calc(var(--spacing) * 5);
  height: calc(var(--spacing) * 5);

  padding-inline: calc(var(--spacing) * 1);
  border-radius: var(--radius-sm);

  font-family: var(--font-sans);

  font-size: 0.6875rem;
  font-weight: 500;
  color: var(--text-color-default);

  background-color: var(--background-color-default);
  box-shadow: inset 0 0 0 1px var(--border-color-accented);

  & > button {
    padding: 0 !important;
  }
}
</style>
