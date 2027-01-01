<script setup lang="ts">
import InputFile from "../InputFile.vue";

const file = new File([], "pattern.embproj");
</script>

<template>
  <div id="input-file-states">
    <InputFile />
    <InputFile :model-value="file" />
    <InputFile :model-value="file" disabled />
  </div>
</template>

<style>
#input-file-states {
  display: flex;
  flex-direction: column;
  gap: calc(var(--spacing) * 2);
}
</style>
