<script setup lang="ts">
import InputColor from "../InputColor.vue";

defineOptions({ inheritAttrs: false });
</script>

<template>
  <div id="input-color-open">
    <InputColor v-bind="$attrs" />
  </div>
</template>

<style>
#input-color-open {
  min-width: calc(var(--spacing) * 72);
  min-height: calc(var(--spacing) * 92);
}
</style>
