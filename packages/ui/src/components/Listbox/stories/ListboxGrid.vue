<script setup lang="ts">
import Listbox from "../Listbox.vue";

defineOptions({ inheritAttrs: false });
</script>

<template>
  <Listbox v-bind="$attrs" class="listbox-grid" />
</template>

<style>
.listbox-grid {
  width: calc(var(--spacing) * 80);
}
</style>
