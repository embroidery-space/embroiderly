<script setup lang="ts">
import InputTags from "../InputTags.vue";
</script>

<template>
  <div id="input-tags-states">
    <InputTags :model-value="['Apple', 'Banana', 'Peach']" />
    <InputTags :model-value="['Apple', 'Banana', 'Peach']" disabled />
  </div>
</template>

<style>
#input-tags-states {
  display: flex;
  flex-direction: column;
  gap: calc(var(--spacing) * 4);

  width: var(--container-xs);
}
</style>
