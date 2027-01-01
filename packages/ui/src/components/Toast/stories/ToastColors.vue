<script setup lang="ts">
import Toast from "../Toast.vue";

const colors = ["primary", "error", "warning", "success", "info", "help", "neutral"] as const;
</script>

<template>
  <div id="toast-colors">
    <Toast v-for="color in colors" :key="color" :color="color" :title="color" paused />
  </div>
</template>

<style>
#toast-colors {
  display: flex;
  flex-direction: column;
  gap: calc(var(--spacing) * 4);

  width: var(--container-2xs);
}
</style>
