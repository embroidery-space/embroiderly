<script setup lang="ts">
import Input from "../Input.vue";

const variants = ["subtle", "outline"] as const;
</script>

<template>
  <div id="input-variants">
    <Input v-for="variant in variants" :key="variant" :variant="variant" :model-value="variant" />
  </div>
</template>

<style>
#input-variants {
  display: flex;
  flex-direction: column;
  gap: calc(var(--spacing) * 2);
}
</style>
