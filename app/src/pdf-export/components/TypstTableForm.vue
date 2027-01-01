<script setup lang="ts">
import { Button, Form, FormField, InputNumber, InputTags } from "@embroiderly/ui";

import { computed, reactive } from "vue";
import z from "zod";

import { useI18n } from "~/composables/";

const emit = defineEmits<{ submit: [columns: string[], rows: number] }>();

const { fluent } = useI18n();

const state = reactive<{ columns: string[] | null; rows: number | null }>({
  columns: [],
  rows: 1,
});

const schema = computed(() =>
  z.object({
    columns: z
      .array(z.string(), fluent.$t("pdf-export-format-table-columns-invalid"))
      .min(1, fluent.$t("pdf-export-format-table-columns-invalid")),
    rows: z.number().min(0),
  }),
);
</script>

<template>
  <Form
    :state="state"
    :schema="schema"
    :class="$style.form"
    @submit="({ data }) => emit('submit', data.columns, data.rows)"
  >
    <FormField name="columns" v-bind="$ta('pdf-export-format-table-columns')">
      <InputTags v-model="state.columns" delimiter="" />
    </FormField>

    <FormField name="rows" :label="$t('pdf-export-format-table-rows')">
      <InputNumber v-model="state.rows" :min="0" :format-options="{ maximumFractionDigits: 0 }" />
    </FormField>

    <div :class="$style.footer">
      <Button type="submit" :label="$t('pdf-export-format-insert')" />
      <Button
        variant="link"
        href="https://typst.app/docs/reference/model/table/"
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
