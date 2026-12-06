<script setup lang="ts">
import Progress from "../Progress.vue";
import type { ProgressProps } from "../Progress.vue";

defineProps<ProgressProps>();
</script>

<template>
  <div id="progress-demo">
    <Progress :value="value" :color="color" />
  </div>
</template>

<style>
#progress-demo {
  width: calc(var(--spacing) * 96);
}
</style>
