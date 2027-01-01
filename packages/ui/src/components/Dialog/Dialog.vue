<script setup lang="ts">
import { useId, useTemplateRef } from "vue";

import { useLocale } from "../../composables/useLocale.ts";
import { useModalDialog } from "../../composables/useModalDialog.ts";
import Button from "../Button/Button.vue";

export interface DialogProps {
  /** The title displayed in the dialog header. */
  title: string;
  /** The description displayed below the title. */
  description?: string;

  /**
   * Whether a click outside the dialog and `Esc` close it. The close button always does.
   * @default true
   */
  dismissible?: boolean;
  /**
   * Whether to display the dialog in fullscreen mode.
   * @default false
   */
  fullscreen?: boolean;

  /**
   * Called when the user closes the dialog with the close button, a click outside, or `Esc`.
   * The dialog stays open if it returns `false`.
   * The `close` function of the slots and `v-model:open` skip it.
   */
  beforeClose?: () => boolean | Promise<boolean>;
}

export interface DialogEmits {
  close: [value?: unknown];
  /** The dialog is closed and its exit animation is over. */
  "after:leave": [];
}

export interface DialogSlots {
  body(props: { close: (value?: unknown) => void }): any;
  footer(props: { close: (value?: unknown) => void }): any;
}

defineOptions({ inheritAttrs: false });

const open = defineModel<boolean>("open", { default: false });
const props = withDefaults(defineProps<DialogProps>(), {
  dismissible: true,
  fullscreen: false,
});
const emit = defineEmits<DialogEmits>();
const slots = defineSlots<DialogSlots>();

const locale = useLocale();

const titleId = useId();
const descriptionId = useId();

const contentRef = useTemplateRef<HTMLDialogElement>("content");

const { rendered, dialogListeners } = useModalDialog({
  dialog: contentRef,
  open,
  onCloseRequest: dismiss,
  onAfterLeave: () => emit("after:leave"),
});

function close(value?: unknown) {
  emit("close", value);
  open.value = false;
}

let isCheckingClose = false;
async function requestClose() {
  // The buttons still react to clicks during the exit animation.
  if (isCheckingClose || !open.value) return;

  isCheckingClose = true;
  try {
    if (!props.beforeClose || (await props.beforeClose())) close();
  } finally {
    isCheckingClose = false;
  }
}

function dismiss() {
  if (props.dismissible) void requestClose();
}

// The dialog's children cover it completely, so only an event on the backdrop has the dialog itself as the target.
// A press that starts inside, such as a text selection, and ends on the backdrop also fires `click` on the dialog.
let isBackdropPressed = false;
function onPointerdown(event: PointerEvent) {
  isBackdropPressed = event.target === event.currentTarget;
}
function onClick(event: MouseEvent) {
  if (isBackdropPressed && event.target === event.currentTarget) dismiss();
}

defineExpose({ contentRef });
</script>

<template>
  <!-- The dialog renders in `body`, so that its key presses don't reach the app's shortcuts. -->
  <Teleport to="body">
    <dialog
      v-if="rendered"
      ref="content"
      v-bind="$attrs"
      :aria-labelledby="titleId"
      :aria-describedby="description ? descriptionId : undefined"
      data-slot="dialog"
      :class="[$style.dialog, { [$style.fullscreen]: fullscreen }]"
      v-on="dialogListeners"
      @pointerdown="onPointerdown"
      @click="onClick"
    >
      <header data-slot="dialog-header" :class="$style.dialogHeader">
        <div data-slot="dialog-heading" :class="$style.dialogHeading">
          <h2 :id="titleId" data-slot="dialog-title" :class="$style.dialogTitle">{{ title }}</h2>
          <p v-if="description" :id="descriptionId" data-slot="dialog-description" :class="$style.dialogDescription">
            {{ description }}
          </p>
        </div>

        <Button
          icon="close"
          color="neutral"
          variant="ghost"
          size="md"
          square
          :aria-label="locale.messages.dialog.close"
          data-slot="dialog-close"
          :class="$style.dialogClose"
          @click="requestClose"
        />
      </header>

      <div data-slot="dialog-body" :class="$style.dialogBody">
        <slot name="body" :close="close" />
      </div>

      <footer v-if="slots.footer" data-slot="dialog-footer" :class="$style.dialogFooter">
        <slot name="footer" :close="close" />
      </footer>
    </dialog>
  </Teleport>
</template>

<style module>
.dialog {
  composes: modal from "../../styles/modules/modal.css";

  grid-template-rows: auto 1fr auto;

  width: var(--container-lg);

  /* `display` on the closed dialog would override the `display: none` of a closed `<dialog>`. */
  &[open] {
    display: grid;
  }

  &.fullscreen {
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    border-radius: 0;

    box-shadow: none;
  }
}

.dialog-header {
  display: flex;
  gap: calc(var(--spacing) * 1.5);
  align-items: center;

  min-height: calc(var(--spacing) * 14);
  padding: calc(var(--spacing) * 4);
  border-bottom: 1px solid var(--border-color-default);
}

.dialog-heading {
  flex: 1;
}

.dialog-title {
  font-weight: 600;
}

.dialog-description {
  margin-top: calc(var(--spacing) * 1);

  font-size: var(--text-sm);
  color: var(--text-color-muted);
}

.dialog-close {
  position: absolute;
  inset-inline-end: calc(var(--spacing) * 4);
  top: calc(var(--spacing) * 4);
}

.dialog-body {
  overflow-y: auto;

  padding: calc(var(--spacing) * 4);
}

.dialog-footer {
  display: flex;
  gap: calc(var(--spacing) * 1.5);
  align-items: center;
  justify-content: flex-end;

  padding: calc(var(--spacing) * 4);
  border-top: 1px solid var(--border-color-default);
}
</style>
