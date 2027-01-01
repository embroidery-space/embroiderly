<script setup lang="ts">
import { reactive } from "vue";
import z from "zod";

import Button from "../../Button/Button.vue";
import Form from "../../Form/Form.vue";
import Input from "../../Input/Input.vue";
import FormField from "../FormField.vue";

const state = reactive({ email: "" });
const schema = z.object({ email: z.string().min(1, "Email is required") });
</script>

<template>
  <Form :state="state" :schema="schema">
    <FormField name="email" label="Email" help="We will never share your email.">
      <Input v-model="state.email" />
    </FormField>

    <Button type="submit" label="Submit" />
  </Form>
</template>
