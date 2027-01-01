<script setup lang="ts">
import { Button, Form, FormField, Input } from "@embroiderly/ui";

import { computed, reactive } from "vue";
import z from "zod";

import { useI18n } from "~/composables/";

const props = defineProps<{ currentSelection?: string }>();
const emit = defineEmits<{ submit: [url: string, displayText?: string] }>();

const { fluent } = useI18n();

const currentSelectionIsURL = z.url().safeParse(props.currentSelection).success;

const state = reactive({
  url: currentSelectionIsURL ? (props.currentSelection ?? "") : "",
  displayText: currentSelectionIsURL ? "" : (props.currentSelection ?? ""),
});

const schema = computed(() =>
  z.object({
    url: z.url(fluent.$t("pdf-export-format-link-url-invalid")),
    displayText: z.string().optional(),
  }),
);
</script>

<template>
  <Form
    :state="state"
    :schema="schema"
    :class="$style.form"
    @submit="({ data }) => emit('submit', data.url, data.displayText || undefined)"
  >
    <FormField name="url" :label="$t('pdf-export-format-link-url')">
      <Input v-model="state.url" />
    </FormField>

    <FormField name="displayText" :label="$t('pdf-export-format-link-display-text')">
      <Input v-model="state.displayText" />
    </FormField>

    <div :class="$style.footer">
      <Button type="submit" :label="$t('pdf-export-format-insert')" />
      <Button
        variant="link"
        href="https://typst.app/docs/reference/model/link/"
        target="_blank"
        :label="$t('pdf-export-format-learn-more')"
      />
    </div>
  </Form>
</template>

<style module>
.form {
  display: flex;
  flex-direction: column;
  gap: calc(var(--spacing) * 2);
  align-items: start;

  width: var(--container-xs);

  padding: calc(var(--spacing) * 2);
}

.footer {
  display: flex;
  gap: calc(var(--spacing) * 2);
  align-items: center;
}
</style>
