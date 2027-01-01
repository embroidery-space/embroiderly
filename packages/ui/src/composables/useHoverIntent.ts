import { computed, onScopeDispose, ref } from "vue";

/**
 * Runs a pointer-driven action after a delay, so that the pointer passing over an element doesn't trigger it.
 *
 * Only one action is pending at a time; scheduling a new one cancels the previous one.
 */
export function useHoverIntent() {
  const timer = ref<ReturnType<typeof setTimeout>>();

  function cancel() {
    clearTimeout(timer.value);
    timer.value = undefined;
  }

  function schedule(action: () => void, delay: number) {
    cancel();
    timer.value = setTimeout(() => {
      timer.value = undefined;
      action();
    }, delay);
  }

  onScopeDispose(cancel);

  return { schedule, cancel, isPending: computed(() => timer.value !== undefined) };
}
