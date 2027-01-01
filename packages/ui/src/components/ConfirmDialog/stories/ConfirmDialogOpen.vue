<script setup lang="ts">
import ConfirmDialogDemo from "./ConfirmDialogDemo.vue";

defineOptions({ inheritAttrs: false });
</script>

<template>
  <div id="confirm-dialog-open">
    <ConfirmDialogDemo v-bind="$attrs" />
  </div>
</template>

<style>
#confirm-dialog-open {
  /* The snapshot area adds a padding of `1rem`, and a larger size would show the page's scrollbars. */
  width: calc(100vw - 2rem);
  height: calc(100vh - 2rem);
}
</style>
