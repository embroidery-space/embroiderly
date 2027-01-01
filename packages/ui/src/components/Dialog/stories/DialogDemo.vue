<script setup lang="ts">
import Button from "../../Button/Button.vue";
import Dialog from "../Dialog.vue";
import type { DialogProps } from "../Dialog.vue";

defineOptions({ inheritAttrs: false });

const open = defineModel<boolean>("open", { default: false });
defineProps<Pick<DialogProps, "title">>();

function show() {
  open.value = true;
}
</script>

<template>
  <Button label="Open Dialog" aria-haspopup="dialog" @click="show" />

  <Dialog v-bind="$attrs" v-model:open="open" :title="title">
    <template #body>
      <Placeholder class="dialog-demo-placeholder" />
    </template>

    <template #footer="{ close }">
      <Button label="Cancel" color="neutral" variant="outline" @click="close()" />
      <Button label="Confirm" @click="close(true)" />
    </template>
  </Dialog>
</template>

<style>
.dialog-demo-placeholder {
  display: inline-flex;

  width: 100%;
  height: calc(var(--spacing) * 48);
}
</style>
