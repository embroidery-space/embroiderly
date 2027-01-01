<script setup lang="ts">
import ColorPicker from "../ColorPicker.vue";
</script>

<template>
  <div id="color-picker-states">
    <ColorPicker />
    <ColorPicker disabled />
  </div>
</template>

<style>
#color-picker-states {
  display: flex;
  gap: calc(var(--spacing) * 8);

  padding: calc(var(--spacing) * 2);
}
</style>
