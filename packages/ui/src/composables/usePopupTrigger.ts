import { onMounted, onUpdated, shallowRef, watchEffect } from "vue";
import type { Ref } from "vue";

export interface PopupTriggerOptions {
  /** The ID of the popup element. */
  contentId: string;
  /** Whether the popup is open. */
  open: Readonly<Ref<boolean>>;
  /** The role of the popup element. */
  role: "menu" | "dialog";
}

/**
 * Returns the element that opens a popup, and keeps its ARIA attributes up to date.
 *
 * The trigger is the root element of the slot that is rendered first in the wrapper.
 * Give the wrapper `display: contents`, so that the trigger keeps its place in the parent's layout.
 */
export function usePopupTrigger(
  wrapper: Readonly<Ref<HTMLElement | null>>,
  { contentId, open, role }: PopupTriggerOptions,
) {
  const trigger = shallowRef<HTMLElement | null>(null);

  function updateTrigger() {
    const element = wrapper.value?.firstElementChild;
    trigger.value = element instanceof HTMLElement && element.id !== contentId ? element : null;
  }

  watchEffect(
    () => {
      const element = trigger.value;
      if (!element) return;

      element.setAttribute("aria-haspopup", role);
      element.setAttribute("aria-expanded", String(open.value));

      if (open.value) element.setAttribute("aria-controls", contentId);
      else element.removeAttribute("aria-controls");
    },
    { flush: "post" },
  );

  onMounted(updateTrigger);
  onUpdated(updateTrigger);

  return trigger;
}
