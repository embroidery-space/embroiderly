<script setup lang="ts">
import { reactive } from "vue";
import z from "zod";

import Button from "../../Button/Button.vue";
import Form from "../../Form/Form.vue";
import FormField from "../../FormField/FormField.vue";
import InputTags from "../InputTags.vue";

const state = reactive<{ columns: string[] }>({ columns: [] });
const schema = z.object({ columns: z.array(z.string()).min(1, "Add at least one column") });
</script>

<template>
  <Form :state="state" :schema="schema" style="width: var(--container-xs)">
    <FormField name="columns" label="Columns">
      <InputTags v-model="state.columns" />
    </FormField>

    <Button type="submit" label="Submit" />
  </Form>
</template>
