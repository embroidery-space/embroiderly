<script setup lang="ts">
import SplitToggle from "../SplitToggle.vue";
import type { SplitToggleProps } from "../SplitToggle.vue";

defineOptions({ inheritAttrs: false });
defineProps<Pick<SplitToggleProps, "items">>();
</script>

<template>
  <div id="split-toggle-open">
    <SplitToggle v-bind="$attrs" :items="items" />
  </div>
</template>

<style>
#split-toggle-open {
  width: calc(var(--spacing) * 48);
  height: calc(var(--spacing) * 48);
}
</style>
