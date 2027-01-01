<script setup lang="ts">
import Select from "../Select.vue";

defineOptions({ inheritAttrs: false });
</script>

<template>
  <div class="select-demo">
    <Select aria-label="Status" v-bind="$attrs" />
  </div>
</template>

<style>
.select-demo > [data-slot="select"] {
  width: calc(var(--spacing) * 48);
}
</style>
