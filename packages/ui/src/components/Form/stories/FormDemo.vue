<script setup lang="ts">
import type { StandardSchemaV1 } from "@standard-schema/spec";
import { reactive } from "vue";

import { Button } from "../..";
import FormField from "../../FormField/FormField.vue";
import Input from "../../Input/Input.vue";
import Form from "../Form.vue";
import type { FormSubmitEvent } from "../Form.vue";

defineProps<{ schema: StandardSchemaV1; onSubmit?: (event: FormSubmitEvent<any>) => void }>();

const state = reactive({ email: "", password: "" });
</script>

<template>
  <Form :state="state" :schema="schema" :class="$style.form" @submit="onSubmit">
    <FormField name="email" label="Email" help="We will never share your email.">
      <Input v-model="state.email" />
    </FormField>

    <FormField name="password" label="Password">
      <Input v-model="state.password" />
    </FormField>

    <Button type="submit" label="Submit" />
  </Form>
</template>

<style module>
.form {
  display: flex;
  flex-direction: column;
  gap: calc(var(--spacing) * 2);
  align-items: start;
}
</style>
