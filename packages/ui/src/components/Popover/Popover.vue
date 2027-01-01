<script setup lang="ts">
import { useEventListener } from "@vueuse/core";
import { ref, useId, useTemplateRef, watchEffect } from "vue";

import { useAnchoredPopover } from "../../composables/useAnchoredPopover.ts";
import type { PopoverAlign, PopoverSide } from "../../composables/useAnchoredPopover.ts";
import { usePopupTrigger } from "../../composables/usePopupTrigger.ts";

export interface PopoverProps {
  /**
   * The preferred side of the trigger to render against when open.
   * @default "bottom"
   */
  side?: PopoverSide;
  /**
   * The preferred alignment against the trigger.
   * @default "center"
   */
  align?: PopoverAlign;

  /** Whether the popover ignores outside clicks and `Esc`, and, therefore, stays open. */
  pinned?: boolean;
}

export interface PopoverSlots {
  /** The trigger. It must be a `button` element, otherwise a click doesn't open the popover. */
  default(props: { open: boolean; pinned: boolean }): any;
  content(props: { close: () => void }): any;
}

const open = defineModel<boolean>("open", { default: false });
const props = withDefaults(defineProps<PopoverProps>(), {
  side: "bottom",
  align: "center",
});
defineSlots<PopoverSlots>();

const contentId = useId();
const fallbackTriggerId = useId();

const root = useTemplateRef<HTMLElement>("root");
const popover = useTemplateRef<HTMLElement>("popover");

const trigger = usePopupTrigger(root, { contentId, open, role: "dialog" });
const triggerId = ref<string>();
watchEffect(
  () => {
    const element = trigger.value;
    if (!element) return;

    // The browser then toggles the popover on click, and light dismiss ignores the trigger.
    if (element instanceof HTMLButtonElement) element.popoverTargetElement = popover.value;

    element.id ||= fallbackTriggerId;
    triggerId.value = element.id;
  },
  { flush: "post" },
);

const { contentAttrs, rendered } = useAnchoredPopover({
  anchor: trigger,
  returnFocus: trigger,
  content: popover,
  open,
  mode: props.pinned ? "manual" : "auto",
  placement: () => ({
    side: props.side,
    align: props.align,
    sideOffset: 4,
  }),
  onShow: focusContent,
});

function focusContent() {
  const elements = popover.value?.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea, [tabindex]");
  const first = [...(elements ?? [])].find((element) => element.tabIndex >= 0 && !element.matches(":disabled"));
  (first ?? popover.value)?.focus({ preventScroll: true });
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== "Escape" || event.defaultPrevented || !open.value || props.pinned) return;

  // An ancestor that listens for `Escape`, such as a dialog, must not close too.
  event.preventDefault();
  event.stopPropagation();
  open.value = false;
}

// `Escape` must close the popover before it reaches a dialog around it, even when focus has left the popover.
useEventListener(
  document,
  "keydown",
  (event) => {
    if (!root.value?.contains(event.target as Node)) onKeydown(event);
  },
  { capture: true },
);
</script>

<template>
  <span ref="root" data-slot="popover" :class="$style.popover" @keydown="onKeydown">
    <slot :open="open" :pinned="pinned" />

    <div
      :id="contentId"
      ref="popover"
      v-bind="contentAttrs"
      role="dialog"
      :aria-labelledby="triggerId"
      tabindex="-1"
      data-slot="popover-content"
      :class="$style.popoverContent"
    >
      <slot v-if="rendered" name="content" :close="() => (open = false)" />
    </div>
  </span>
</template>

<style module>
.popover {
  display: contents;
}

.popover-content {
  composes: popup from "../../styles/modules/popup.css";

  text-align: start;
}
</style>
