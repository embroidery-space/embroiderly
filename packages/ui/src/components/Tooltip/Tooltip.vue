<script lang="ts">
const SKIP_DELAY = 300;
const CLOSE_DELAY = 100;

// Shared by all tooltips: only one is open at a time, and moving to another trigger opens its tooltip without a delay.
let closeActive: (() => void) | undefined;
let closedAt = -Infinity;
</script>

<script setup lang="ts">
import { unrefElement, useEventListener, whenever } from "@vueuse/core";
import type { MaybeElement } from "@vueuse/core";
import { cloneVNode, computed, onScopeDispose, ref, shallowRef, useId, useTemplateRef, watch } from "vue";

import { useAnchoredPopover } from "../../composables/useAnchoredPopover.ts";
import type { PopoverAlign, PopoverSide } from "../../composables/useAnchoredPopover.ts";
import { useHoverIntent } from "../../composables/useHoverIntent.ts";
import { parseShortcutDisplay } from "../../utils/shortcut.ts";
import Kbd from "../Kbd/Kbd.vue";

export interface TooltipProps {
  /** The text content of the tooltip. */
  text?: string;
  /** Keyboard shortcut string displayed after text. */
  shortcut?: string;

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

  /**
   * The time in milliseconds to delay before showing the tooltip on hover.
   * @default 700
   */
  delayDuration?: number;

  /** Whether the tooltip is disabled. */
  disabled?: boolean;
}

export interface TooltipSlots {
  /** The trigger. It must be a single element or component. */
  default(): any;
}

const open = defineModel<boolean>("open", { default: false });
const props = withDefaults(defineProps<TooltipProps>(), {
  side: "bottom",
  align: "center",

  delayDuration: 700,
});
const slots = defineSlots<TooltipSlots>();

const contentId = useId();
const content = useTemplateRef<HTMLElement>("content");
const trigger = shallowRef<HTMLElement | null>(null);

const canShow = computed(() => !props.disabled && !!(props.text || props.shortcut));
const visible = computed({
  get: () => open.value && canShow.value,
  set: (value) => (open.value = value),
});

const { contentAttrs } = useAnchoredPopover({
  anchor: trigger,
  content,
  open: visible,
  mode: "manual",
  placement: () => ({ side: props.side, align: props.align, sideOffset: 4 }),
});

const hoverIntent = useHoverIntent();

function show() {
  hoverIntent.cancel();
  if (canShow.value) open.value = true;
}

function hide() {
  hoverIntent.cancel();
  open.value = false;
}

whenever(() => !canShow.value, hide);

// The content of a closed tooltip isn't in the DOM. It stays there until the exit transition ends.
const rendered = ref(visible.value);

function release() {
  if (closeActive !== hide) return;
  closeActive = undefined;
  closedAt = performance.now();
}

watch(
  visible,
  (isVisible) => {
    if (!isVisible) return release();

    rendered.value = true;
    if (closeActive !== hide) closeActive?.();
    closeActive = hide;
  },
  { immediate: true },
);

async function onToggle(event: Event) {
  if ((event as ToggleEvent).newState !== "closed") return;

  await Promise.allSettled(content.value?.getAnimations().map((animation) => animation.finished) ?? []);
  if (!visible.value) rendered.value = false;
}

function onPointerenter(event: PointerEvent) {
  if (event.pointerType === "touch") return;

  // The pointer came back before the tooltip closed.
  if (visible.value) return hoverIntent.cancel();

  const skipDelay = closeActive !== undefined || performance.now() - closedAt < SKIP_DELAY;
  if (skipDelay) show();
  else hoverIntent.schedule(show, props.delayDuration);
}

// The delay lets the pointer move from the trigger onto the tooltip.
function onPointerleave(event: PointerEvent) {
  if (event.pointerType === "touch") return;

  if (visible.value) hoverIntent.schedule(hide, CLOSE_DELAY);
  else hoverIntent.cancel();
}

function onFocus(event: FocusEvent) {
  if ((event.target as HTMLElement).matches(":focus-visible")) show();
}

// The capture phase on `window` runs first, so `Escape` closes the tooltip before a popover or a dialog around it.
useEventListener(
  window,
  "keydown",
  (event) => {
    if (event.key !== "Escape" || event.defaultPrevented || !visible.value) return;
    event.preventDefault();
    hide();
  },
  { capture: true },
);

function setTrigger(element: unknown) {
  const node = unrefElement(element as MaybeElement);
  trigger.value = node instanceof HTMLElement ? node : null;
}

// Cloning the slot's vnode attaches the tooltip to the trigger without a wrapper element,
// so the trigger stays a direct child of whatever surrounds the tooltip.
function renderTrigger() {
  const [vnode] = slots.default?.() ?? [];
  if (!vnode) return;

  return cloneVNode(
    vnode,
    {
      ref: setTrigger,
      ...(visible.value && { "aria-describedby": contentId }),
      onPointerenter,
      onPointerleave,
      onPointerdown: hide,
      onFocus,
      onBlur: hide,
    },
    true,
  );
}

onScopeDispose(release);
</script>

<template>
  <component :is="renderTrigger()" />

  <!-- `mousedown` and `click` stop here, so that a press on the tooltip doesn't reach a clickable element around the trigger. -->
  <div
    v-if="rendered"
    :id="contentId"
    ref="content"
    v-bind="contentAttrs"
    role="tooltip"
    data-slot="tooltip"
    :class="$style.tooltip"
    @toggle="onToggle"
    @pointerenter="hoverIntent.cancel"
    @pointerleave="onPointerleave"
    @mousedown.stop.prevent
    @click.stop
  >
    <span v-if="text" data-slot="tooltip-text" :class="$style.tooltipText">{{ text }}</span>
    <span v-if="shortcut" data-slot="tooltip-kbds" :class="$style.tooltipKbds">
      <Kbd v-for="(key, i) in parseShortcutDisplay(shortcut)" :key="i" :value="key" />
    </span>
  </div>
</template>

<style module>
.tooltip {
  composes: popup from "../../styles/modules/popup.css";

  cursor: default;
  user-select: none;

  gap: calc(var(--spacing) * 1);
  align-items: center;

  height: calc(var(--spacing) * 6);
  padding-block: calc(var(--spacing) * 1);
  padding-inline: calc(var(--spacing) * 2.5);
  border-radius: var(--radius-sm);

  font-size: var(--text-xs);
  font-weight: 400;
  text-align: start;

  box-shadow:
    0 0 0 1px var(--border-color-default),
    var(--shadow-sm);

  /* `display` on the closed tooltip would override the `display: none` of a closed popover. */
  &:popover-open {
    display: flex;
  }
}

.tooltip-text {
  overflow: hidden;

  text-overflow: ellipsis;
  white-space: nowrap;
}

.tooltip-kbds {
  display: none;
  flex-shrink: 0;
  gap: calc(var(--spacing) * 0.5);
  align-items: center;

  &:not(:first-child)::before {
    content: "·";

    margin-inline-end: calc(var(--spacing) * 0.5);
  }

  /* Without a text, a narrow window would otherwise show an empty tooltip. */
  &:only-child {
    display: inline-flex;
  }

  @media (width >= 64rem) {
    display: inline-flex;
  }
}
</style>
