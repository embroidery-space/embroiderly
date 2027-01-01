<script setup lang="ts">
import Toggle from "../Toggle.vue";
</script>

<template>
  <div id="toggle-states">
    <Toggle icon="visibility" tooltip="Default" />
    <Toggle icon="visibility" tooltip="Disabled" disabled />
    <Toggle icon="visibility" tooltip="Toggled" :model-value="true" />
    <Toggle icon="visibility" tooltip="Toggled disabled" :model-value="true" disabled />
  </div>
</template>

<style>
#toggle-states {
  display: flex;
  flex-direction: column;
  gap: calc(var(--spacing) * 2);
}
</style>
