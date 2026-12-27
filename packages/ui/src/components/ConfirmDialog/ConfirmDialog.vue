<script setup lang="ts">
import { useId, useTemplateRef } from "vue";

import { useLocale } from "../../composables/useLocale.ts";
import { useModalDialog } from "../../composables/useModalDialog.ts";
import Button from "../Button/Button.vue";
import type { ButtonProps } from "../Button/Button.vue";

export interface ConfirmDialogProps {
  /** The title displayed in the confirm dialog header. */
  title?: string;
  /** The description displayed below the title. */
  description?: string;

  /** Props for the "Yes" button. If `null`, the button is hidden. */
  yesButton?: ButtonProps | null;
  /** Props for the "No" button. If `null`, the button is hidden. */
  noButton?: ButtonProps | null;
}

export interface ConfirmDialogEmits {
  /** The value is `true` for "Yes", `false` for "No", and `undefined` for "Cancel" and `Esc`. */
  close: [value?: boolean];
  /** The dialog is closed and its exit animation is over. */
  "after:leave": [];
}

defineOptions({ inheritAttrs: false });

const open = defineModel<boolean>("open", { default: false });
const props = defineProps<ConfirmDialogProps>();
const emit = defineEmits<ConfirmDialogEmits>();

const locale = useLocale();

const titleId = useId();
const descriptionId = useId();

const { rendered, dialogListeners } = useModalDialog({
  dialog: useTemplateRef<HTMLDialogElement>("dialog"),
  open,
  onCloseRequest: () => close(),
  onAfterLeave: () => emit("after:leave"),
});

function close(value?: boolean) {
  emit("close", value);
  open.value = false;
}
</script>

<template>
  <!-- The dialog renders in `body`, so that its key presses don't reach the app's shortcuts. -->
  <Teleport to="body">
    <dialog
      v-if="rendered"
      ref="dialog"
      v-bind="$attrs"
      role="alertdialog"
      :aria-labelledby="titleId"
      :aria-describedby="description ? descriptionId : undefined"
      data-slot="confirm-dialog"
      :class="$style.confirmDialog"
      v-on="dialogListeners"
    >
      <header data-slot="confirm-dialog-header" :class="$style.confirmDialogHeader">
        <h2 :id="titleId" data-slot="confirm-dialog-title" :class="$style.confirmDialogTitle">{{ title }}</h2>
        <p
          v-if="description"
          :id="descriptionId"
          data-slot="confirm-dialog-description"
          :class="$style.confirmDialogDescription"
        >
          {{ description }}
        </p>
      </header>

      <footer data-slot="confirm-dialog-footer" :class="$style.confirmDialogFooter">
        <Button
          autofocus
          color="neutral"
          variant="outline"
          :label="locale.messages.confirmDialog.cancel"
          @click="close()"
        />
        <Button
          v-if="props.noButton !== null"
          color="neutral"
          variant="soft"
          :label="locale.messages.confirmDialog.no"
          v-bind="props.noButton"
          @click="close(false)"
        />
        <Button
          v-if="props.yesButton !== null"
          color="primary"
          variant="solid"
          :label="locale.messages.confirmDialog.yes"
          v-bind="props.yesButton"
          @click="close(true)"
        />
      </footer>
    </dialog>
  </Teleport>
</template>

<style module>
.confirm-dialog {
  composes: modal from "../../styles/modules/modal.css";

  flex-direction: column;

  width: max-content;
  min-width: var(--container-md);

  /* `display` on the closed dialog would override the `display: none` of a closed `<dialog>`. */
  &[open] {
    display: flex;
  }
}

.confirm-dialog-header {
  min-height: calc(var(--spacing) * 12);
  padding: calc(var(--spacing) * 4);
  padding-bottom: 0;
}

.confirm-dialog-title {
  font-weight: 600;
}

.confirm-dialog-description {
  margin-top: calc(var(--spacing) * 1);

  font-size: var(--text-sm);
  color: var(--text-color-muted);
  white-space: pre-line;
}

.confirm-dialog-footer {
  display: flex;
  gap: calc(var(--spacing) * 1.5);
  align-items: center;
  justify-content: flex-end;

  padding: calc(var(--spacing) * 4);
}
</style>
