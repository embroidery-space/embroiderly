import { useEventListener } from "@vueuse/core";
import { computed, onBeforeUnmount, ref, shallowReactive, watch } from "vue";
import type { Ref } from "vue";

import { waitForAnimations } from "../utils/animation.ts";

const openDialogs = shallowReactive<HTMLDialogElement[]>([]);

/** The open modal dialog that is above all others. Everything outside it is inert. */
export const topmostDialog = computed(() => openDialogs.at(-1));

function removeOpenDialog(dialog: HTMLDialogElement) {
  const index = openDialogs.indexOf(dialog);
  if (index !== -1) openDialogs.splice(index, 1);
}

export interface ModalDialogOptions {
  /** The dialog element. Render it only while `rendered` is `true`. */
  dialog: Readonly<Ref<HTMLDialogElement | null>>;
  /** The open state, kept in sync with the dialog's own state. */
  open: Ref<boolean>;
  /** Called when the user asks to close the dialog with `Esc` or another platform gesture. The dialog stays open until `open` changes. */
  onCloseRequest: () => void;
  /** Called when the dialog is closed and its exit animation is over. */
  onAfterLeave: () => void;
}

/** Shows a `<dialog>` element as a modal, and keeps its content rendered until the exit animation ends. */
export function useModalDialog({ dialog, open, onCloseRequest, onAfterLeave }: ModalDialogOptions) {
  const rendered = ref(open.value);
  watch(open, (isOpen) => {
    if (isOpen) rendered.value = true;
  });

  watch(
    [open, dialog],
    ([isOpen, element]) => {
      if (!element || element.open === isOpen) return;
      if (isOpen) {
        element.showModal();
        removeOpenDialog(element);
        openDialogs.push(element);
      } else element.close();
    },
    { flush: "post" },
  );

  async function onClose(event: Event) {
    const element = event.currentTarget as HTMLDialogElement;

    // `close` fires asynchronously, so the dialog may be open again.
    if (element.open) return;

    removeOpenDialog(element);
    open.value = false;

    await waitForAnimations(element);
    if (open.value) return;

    rendered.value = false;
    onAfterLeave();
  }

  // `Esc` is handled here and not in `cancel`, because browsers let a page prevent `cancel` only once per user interaction.
  // The next `Esc` would close the dialog, and also the one below it, without asking.
  // The listener is on `document`, because focus is on `body` after a click on plain text in the dialog.
  useEventListener(document, "keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
    if (!dialog.value || dialog.value !== topmostDialog.value) return;

    event.preventDefault();
    onCloseRequest();
  });

  function onCancel(event: Event) {
    // A file input inside the dialog also fires `cancel`, and that event bubbles.
    if (event.target !== event.currentTarget) return;

    event.preventDefault();
    onCloseRequest();
  }

  // Removing an open dialog from the DOM doesn't restore focus, but closing it does.
  onBeforeUnmount(() => {
    if (!dialog.value) return;

    dialog.value.close();
    removeOpenDialog(dialog.value);
  });

  return { rendered, dialogListeners: { cancel: onCancel, close: onClose } };
}
