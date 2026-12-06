<script setup lang="ts">
import RadioGroup from "../../RadioGroup/RadioGroup.vue";
import FormField from "../FormField.vue";
</script>

<template>
  <FormField label="Size">
    <RadioGroup :items="['Small', 'Medium', 'Large']" />
  </FormField>
</template>
