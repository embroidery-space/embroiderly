<script setup lang="ts">
import { reactive } from "vue";
import z from "zod";

import Button from "../../Button/Button.vue";
import Form from "../../Form/Form.vue";
import FormField from "../../FormField/FormField.vue";
import InputFile from "../InputFile.vue";

const state = reactive<{ template: File | undefined }>({ template: undefined });
const schema = z.object({ template: z.instanceof(File, { error: "Template is required" }) });
</script>

<template>
  <Form :state="state" :schema="schema">
    <FormField name="template" label="Template">
      <InputFile v-model="state.template" />
    </FormField>

    <Button type="submit" label="Submit" />
  </Form>
</template>
