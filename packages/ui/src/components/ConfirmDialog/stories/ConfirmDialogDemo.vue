<script setup lang="ts">
import Button from "../../Button/Button.vue";
import ConfirmDialog from "../ConfirmDialog.vue";

defineOptions({ inheritAttrs: false });

const open = defineModel<boolean>("open", { default: false });

function show() {
  open.value = true;
}
</script>

<template>
  <Button label="Open Confirm Dialog" aria-haspopup="dialog" @click="show" />

  <ConfirmDialog v-bind="$attrs" v-model:open="open" />
</template>
