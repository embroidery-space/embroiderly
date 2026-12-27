<script setup lang="ts">
import { computed, inject, useTemplateRef } from "vue";

import { useRemToPx } from "../../composables/useRemToPx.ts";
import { splitterPanelsKey } from "../../composables/useSplitter.ts";
import type { SplitterPanelContext } from "../../composables/useSplitter.ts";
import { splitSize, stepSize } from "../../utils/splitter.ts";

interface DragState {
  pointerId: number;
  startX: number;
  startSizes: PanelSizes;
}

type PanelSizes = Map<SplitterPanelContext, number>;

const panels = inject(splitterPanelsKey)!;
const { remToPx } = useRemToPx();

const handle = useTemplateRef("handle");

const before = computed(() => getPanel(handle.value?.previousElementSibling));
const after = computed(() => getPanel(handle.value?.nextElementSibling));

/** The panel that the separator describes and the keyboard resizes. A panel with its own size takes precedence. */
const primary = computed(() => (before.value?.fill.value && !after.value?.fill.value ? after.value : before.value));
const secondary = computed(() => (primary.value === before.value ? after.value : before.value));

const ariaAttrs = computed(() => {
  if (!primary.value || !secondary.value) return {};

  const { id, label, size, bounds } = primary.value;
  const { size: secondarySize, bounds: secondaryBounds } = secondary.value;

  const minSize = bounds.value.collapsedSize ?? bounds.value.minSize;
  const secondaryMinSize = secondaryBounds.value.collapsedSize ?? secondaryBounds.value.minSize;
  const maxSize = size.value + secondarySize.value - secondaryMinSize;

  return {
    "aria-controls": id,
    "aria-label": label.value,
    "aria-valuenow": Math.round(size.value),
    "aria-valuemin": Math.round(minSize),
    // The content of a panel can make it larger than its bounds allow.
    "aria-valuemax": Math.round(Math.max(maxSize, size.value)),
  };
});

function getPanel(element: Element | null | undefined) {
  return element ? panels.get(element) : undefined;
}

function measurePanels(): PanelSizes {
  return new Map([...panels].map(([element, panel]) => [panel, element.getBoundingClientRect().width]));
}

/** Resizes the first panel to the target size at the expense of the second one. */
function resizePanels(first: SplitterPanelContext, second: SplitterPanelContext, target: number, sizes: PanelSizes) {
  const total = sizes.get(first)! + sizes.get(second)!;
  const next = splitSize(target, total, first.bounds.value, second.bounds.value);
  if (!next) return;

  // The panels that share the free space must keep their current sizes, except for the resized ones.
  for (const [panel, size] of sizes) {
    if (panel.fill.value && size > 0) panel.setShare(size);
  }

  first.resize(next[0]);
  second.resize(next[1]);
}

let drag: DragState | undefined;

function onPointerdown(event: PointerEvent) {
  if (event.button !== 0) return;

  drag = { pointerId: event.pointerId, startX: event.clientX, startSizes: measurePanels() };

  // Simulated pointers may not support capture.
  try {
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  } catch {
    // The drag still works while the pointer stays over the handle.
  }
}

function onPointermove(event: PointerEvent) {
  if (event.pointerId !== drag?.pointerId || !before.value || !after.value) return;

  const { startX, startSizes } = drag;
  const target = startSizes.get(before.value)! + event.clientX - startX;
  resizePanels(before.value, after.value, target, startSizes);
}

function onKeydown(event: KeyboardEvent) {
  if (!primary.value || !secondary.value) return;

  const { bounds, collapsed } = primary.value;

  if (event.key === "Enter") {
    event.preventDefault();
    if (bounds.value.collapsedSize !== undefined) collapsed.value = !collapsed.value;
    return;
  }

  const sizes = measurePanels();
  const size = sizes.get(primary.value)!;
  const total = size + sizes.get(secondary.value)!;
  const step = primary.value === before.value ? remToPx(1) : -remToPx(1);

  let target: number;
  switch (event.key) {
    case "ArrowLeft":
      target = stepSize(size, -step, bounds.value);
      break;
    case "ArrowRight":
      target = stepSize(size, step, bounds.value);
      break;
    case "Home":
      target = 0;
      break;
    case "End":
      target = total;
      break;
    default:
      return;
  }

  event.preventDefault();
  resizePanels(primary.value, secondary.value, target, sizes);
}
</script>

<template>
  <!-- `mousedown` is prevented so that a drag doesn't move focus away from the content of a panel. -->
  <div
    ref="handle"
    role="separator"
    tabindex="0"
    aria-orientation="vertical"
    v-bind="ariaAttrs"
    data-slot="splitter-handle"
    :class="$style.splitterHandle"
    @mousedown.prevent
    @pointerdown="onPointerdown"
    @pointermove="onPointermove"
    @pointerup="drag = undefined"
    @lostpointercapture="drag = undefined"
    @keydown="onKeydown"
  ></div>
</template>

<style module>
.splitter-handle {
  touch-action: none;
  cursor: ew-resize;
  user-select: none;

  position: relative;

  flex: 0 0 4px;

  background-color: var(--border-color-default);

  /* Extends the area that takes the pointer beyond the visible line. */
  &::after {
    content: "";

    position: absolute;
    inset-block: 0;
    inset-inline: -3px;
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
  }
}
</style>
