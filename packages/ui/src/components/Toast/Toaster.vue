<script setup lang="ts">
import { useWindowFocus } from "@vueuse/core";
import { computed, onMounted, shallowRef, useTemplateRef, watch } from "vue";

import { useLocale } from "../../composables/useLocale.ts";
import { topmostDialog } from "../../composables/useModalDialog.ts";
import { useToast } from "../../composables/useToast.ts";

import Toast from "./Toast.vue";

const { toasts, remove } = useToast();
const locale = useLocale();

const region = useTemplateRef<HTMLElement>("region");

const hoveredElement = shallowRef<Element | null>(null);
const focusedElement = shallowRef<Element | null>(null);

const isWindowFocused = useWindowFocus();
const isPaused = computed(() => !!hoveredElement.value || !!focusedElement.value || !isWindowFocused.value);

let focusedBeforeRegion: HTMLElement | null = null;

function onFocusin(event: FocusEvent) {
  focusedElement.value = event.target as Element;

  const previous = event.relatedTarget;
  if (previous instanceof HTMLElement && !region.value?.contains(previous)) focusedBeforeRegion = previous;
}

// Browsers don't reliably fire `pointerleave` and `focusout` for a removed element, so the toasts left would stay paused.
function onBeforeLeave(toast: Element) {
  if (toast.contains(hoveredElement.value)) hoveredElement.value = null;
  if (toast.contains(focusedElement.value)) {
    focusedBeforeRegion?.focus({ preventScroll: true });
    focusedElement.value = null;
  }
}

// The region stays open while it's empty, because screen readers only announce changes in a live region that already exists.
onMounted(() => region.value?.showPopover());

// The browser hides a popover when it moves in the DOM, and doesn't report that the pointer and focus left it.
watch(
  topmostDialog,
  () => {
    hoveredElement.value = null;
    focusedElement.value = null;
    region.value?.showPopover();
  },
  { flush: "post" },
);
</script>

<template>
  <!-- `mousedown` stops here because the splitter's resize handles hit-test it on `body` by coordinates, regardless of the top layer. -->
  <!-- Everything outside an open modal dialog is inert, so the region moves into the dialog. -->
  <Teleport :to="topmostDialog ?? 'body'" :disabled="!topmostDialog">
    <section
      ref="region"
      popover="manual"
      :aria-label="locale.messages.toast.region"
      aria-live="polite"
      data-slot="toaster"
      :class="$style.toaster"
      @pointerover="hoveredElement = $event.target as Element"
      @pointerleave="hoveredElement = null"
      @focusin="onFocusin"
      @focusout="focusedElement = null"
      @mousedown.stop
    >
      <TransitionGroup :leave-active-class="$style.leaving" @before-leave="onBeforeLeave">
        <Toast
          v-for="{ id, ...toast } of toasts"
          :key="id"
          v-bind="toast"
          :paused="isPaused"
          :class="$style.toast"
          @close="remove(id)"
        />
      </TransitionGroup>
    </section>
  </Teleport>
</template>

<style module>
.toaster {
  position: fixed;
  inset: auto calc(var(--spacing) * 4) calc(var(--spacing) * 4) auto;

  overflow: visible;
  flex-direction: column-reverse;
  gap: calc(var(--spacing) * 4);

  width: min(100% - var(--spacing) * 8, var(--spacing) * 96);

  color: inherit;

  background-color: transparent;

  /* `display` on the closed region would override the `display: none` of a closed popover. */
  &:popover-open {
    display: flex;
  }
}

.toast {
  transition-timing-function: var(--ease-out);
  transition-duration: 200ms;
  transition-property: opacity, translate;

  @starting-style {
    translate: 100% 0;

    opacity: 0%;
  }

  &.leaving {
    pointer-events: none;

    translate: 100% 0;

    opacity: 0%;

    transition-timing-function: var(--ease-in);
  }
}
</style>
