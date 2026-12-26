<script setup lang="ts">
import { onScopeDispose } from "vue";

import { useToast } from "../../../composables/useToast.ts";
import Button from "../../Button/Button.vue";
import type { ToastProps } from "../Toast.vue";

const props = defineProps<Pick<ToastProps, "type" | "duration" | "actions">>();

const colors = ["primary", "error", "warning", "success", "info", "help", "neutral"] as const;

const { toasts, add } = useToast();
let counter = 0;

function addToast() {
  counter++;
  add({
    title: `Toast #${counter}`,
    description: `This is toast number ${counter}.`,
    color: colors[counter % colors.length],
    ...props,
  });
}

// The toasts are shared, so the next story would show the ones left here.
onScopeDispose(() => (toasts.value = []));
</script>

<template>
  <Button label="Add Toast" @click="addToast" />
</template>
