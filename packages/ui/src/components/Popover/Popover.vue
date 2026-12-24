<script lang="ts">
import { defineComponent, provide } from "vue";
import type { PropType } from "vue";

import { PORTAL_TARGET_INJECTION_KEY } from "../../composables/usePortal.ts";

// Overlays that teleport to `body` would render behind the popover, which is in the top layer.
// Remove `PortalTarget` once no Reka overlay can open inside a popover.
const PortalTarget = defineComponent({
  props: { target: { type: Object as PropType<HTMLElement | null>, default: null } },
  setup(props, { slots }) {
    provide(
      PORTAL_TARGET_INJECTION_KEY,
      computed(() => props.target ?? GLOBAL_PORTAL),
    );
    return () => slots["default"]?.();
  },
});
</script>

<script setup lang="ts">
import { useEventListener } from "@vueuse/core";
import { computed, onMounted, onUpdated, ref, shallowRef, useId, useTemplateRef, watch, watchEffect } from "vue";

import { useAnchoredPopover } from "../../composables/useAnchoredPopover.ts";
import type { PopoverAlign, PopoverSide } from "../../composables/useAnchoredPopover.ts";
import { GLOBAL_PORTAL } from "../../composables/usePortal.ts";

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

// The trigger is the slot's root element. The wrapper has `display: contents`, so the trigger keeps its place in the parent's layout.
const trigger = shallowRef<HTMLElement | null>(null);
const triggerId = ref<string>();
function updateTrigger() {
  const element = root.value?.firstElementChild;
  trigger.value = element instanceof HTMLElement && element.id !== contentId ? element : null;
}

watchEffect(
  () => {
    const element = trigger.value;
    if (!element) return;

    // The browser then toggles the popover on click, and light dismiss ignores the trigger.
    if (element instanceof HTMLButtonElement) element.popoverTargetElement = popover.value;

    element.id ||= fallbackTriggerId;
    triggerId.value = element.id;

    element.setAttribute("aria-haspopup", "dialog");
    element.setAttribute("aria-expanded", String(open.value));

    if (open.value) element.setAttribute("aria-controls", contentId);
    else element.removeAttribute("aria-controls");
  },
  { flush: "post" },
);

const { contentAttrs } = useAnchoredPopover({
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

// The content of a closed popover isn't rendered. It stays rendered until the exit transition ends.
const rendered = ref(open.value);
watch(open, (isOpen) => {
  if (isOpen) rendered.value = true;
});

// The content is rendered before the popover shows, so that the popover is positioned with its final size.
function onBeforeToggle(event: Event) {
  if ((event as ToggleEvent).newState === "open") rendered.value = true;
}

async function onToggle(event: Event) {
  if ((event as ToggleEvent).newState !== "closed") return;

  await Promise.allSettled(popover.value?.getAnimations().map((animation) => animation.finished) ?? []);
  if (!open.value) rendered.value = false;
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

onMounted(updateTrigger);
onUpdated(updateTrigger);
</script>

<template>
  <span ref="root" data-slot="popover" :class="$style.popover" @keydown="onKeydown">
    <slot :open="open" :pinned="pinned" />

    <!--
      `mousedown` stops here because the splitter's resize handles hit-test `mousedown` on `body` by coordinates and DOM order.
      That test does not know the top layer, so a press inside the popover over a handle would start a resize instead of a click.
    -->
    <div
      :id="contentId"
      ref="popover"
      v-bind="contentAttrs"
      role="dialog"
      :aria-labelledby="triggerId"
      tabindex="-1"
      data-slot="popover-content"
      :class="$style.popoverContent"
      @beforetoggle="onBeforeToggle"
      @toggle="onToggle"
      @mousedown.stop
    >
      <PortalTarget v-if="rendered" :target="popover">
        <slot name="content" :close="() => (open = false)" />
      </PortalTarget>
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
