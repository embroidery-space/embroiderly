<script setup lang="ts">
import { ref } from "vue";

import { useConfirm } from "../../../composables/useConfirm.ts";
import Button from "../../Button/Button.vue";
import Dialog from "../Dialog.vue";

const open = ref(false);

const confirm = useConfirm();

async function confirmClose() {
  return !!(await confirm.open({ title: "Discard Changes", description: "Your changes will be lost." }).result);
}

function show() {
  open.value = true;
}
</script>

<template>
  <Button label="Open Dialog" @click="show" />

  <Dialog v-model:open="open" title="Dialog Title" :before-close="confirmClose">
    <template #body>
      <p>Dialog content</p>
    </template>
  </Dialog>
</template>
