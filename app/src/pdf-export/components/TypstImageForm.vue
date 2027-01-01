<script setup lang="ts">
import { Button, Form, FormField, Input, Select } from "@embroiderly/ui";

import { computed, reactive } from "vue";
import z from "zod";

import { useI18n } from "~/composables/";

defineProps<{ images?: string[] }>();
const emit = defineEmits<{ submit: [fileName: string, alt?: string] }>();

const { fluent } = useI18n();

const state = reactive<{ fileName: string | number | undefined; alt: string }>({
  fileName: undefined,
  alt: "",
});

const schema = computed(() =>
  z.object({
    fileName: z.string(fluent.$t("pdf-export-format-image-file-invalid")),
    alt: z.string().optional(),
  }),
);
</script>

<template>
  <Form
    :state="state"
    :schema="schema"
    :class="$style.form"
    @submit="({ data }) => emit('submit', data.fileName, data.alt || undefined)"
  >
    <FormField name="fileName" v-bind="$ta('pdf-export-format-image-file')">
      <Select v-model="state.fileName" :items="images" />
    </FormField>

    <FormField name="alt" :label="$t('pdf-export-format-image-alt')">
      <Input v-model="state.alt" />
    </FormField>

    <div :class="$style.footer">
      <Button type="submit" :label="$t('pdf-export-format-insert')" />
      <Button
        variant="link"
        href="https://typst.app/docs/reference/visualize/image/"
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
