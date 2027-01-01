<script setup lang="ts">
import SplitToggle from "../SplitToggle.vue";
import type { SplitToggleProps } from "../SplitToggle.vue";

defineProps<Pick<SplitToggleProps, "items">>();
</script>

<template>
  <div id="split-toggle-states">
    <SplitToggle model-value="pencil" :items="items" />
    <SplitToggle model-value="pencil" :items="items" disabled />
  </div>
</template>

<style>
#split-toggle-states {
  display: flex;
  gap: calc(var(--spacing) * 4);
  align-items: flex-start;
}
</style>
