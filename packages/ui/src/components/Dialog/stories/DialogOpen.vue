<script setup lang="ts">
import DialogDemo from "./DialogDemo.vue";

defineOptions({ inheritAttrs: false });
defineProps<{ title: string }>();
</script>

<template>
  <div id="dialog-open">
    <DialogDemo v-bind="$attrs" :title="title" />
  </div>
</template>

<style>
#dialog-open {
  /* The snapshot area adds a padding of `1rem`, and a larger size would show the page's scrollbars. */
  width: calc(100vw - 2rem);
  height: calc(100vh - 2rem);
}
</style>
