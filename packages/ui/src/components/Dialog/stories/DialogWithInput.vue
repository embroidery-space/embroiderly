<script setup lang="ts">
import Dialog from "../Dialog.vue";

defineOptions({ inheritAttrs: false });
</script>

<template>
  <Dialog v-bind="$attrs" title="Dialog Title" open>
    <template #body>
      <p>Dialog content</p>
      <input type="file" aria-label="File" />
    </template>
  </Dialog>
</template>
