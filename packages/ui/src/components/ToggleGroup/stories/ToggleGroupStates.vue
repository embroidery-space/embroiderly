<script setup lang="ts">
import ToggleGroup from "../ToggleGroup.vue";
import type { ToggleGroupProps } from "../ToggleGroup.vue";

defineProps<Pick<ToggleGroupProps, "items">>();
</script>

<template>
  <div id="toggle-group-stories">
    <ToggleGroup :items="items" model-value="solid" />
    <ToggleGroup :items="items" model-value="solid" disabled />
  </div>
</template>

<style>
#toggle-group-stories {
  display: flex;
  flex-direction: column;
  gap: calc(var(--spacing) * 2);
}
</style>
