import { createSharedComposable } from "@vueuse/core";
import { ref } from "vue";

import type { ToastProps } from "../components/Toast/Toast.vue";

export interface Toast extends Omit<ToastProps, "paused"> {
  id: number;
}

const MAX_TOASTS = 5;

export const useToast = createSharedComposable(() => {
  const toasts = ref<Toast[]>([]);
  let nextId = 0;

  function add(toast: Omit<Toast, "id">): void {
    toasts.value = [...toasts.value, { ...toast, id: nextId++ }].slice(-MAX_TOASTS);
  }

  function remove(id: number): void {
    toasts.value = toasts.value.filter((toast) => toast.id !== id);
  }

  return { toasts, add, remove };
});
