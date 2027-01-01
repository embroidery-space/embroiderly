<script setup lang="ts">
import Editable from "../Editable.vue";
</script>

<template>
  <div id="editable-states">
    <Editable model-value="Default" />
    <Editable model-value="" placeholder="Placeholder" />
    <Editable model-value="Disabled" disabled />
  </div>
</template>

<style>
#editable-states {
  display: flex;
  flex-direction: column;
  gap: calc(var(--spacing) * 2);
}
</style>
