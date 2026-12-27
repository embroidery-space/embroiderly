<script setup lang="ts">
import { useElementSize } from "@vueuse/core";
import { computed, inject, onBeforeUnmount, onMounted, ref, useAttrs, useId, useTemplateRef } from "vue";
import type { CSSProperties } from "vue";

import { useRemToPx } from "../../composables/useRemToPx.ts";
import { splitterPanelsKey } from "../../composables/useSplitter.ts";
import type { SplitterPanelContext, SplitterSize } from "../../composables/useSplitter.ts";
import type { PanelSize } from "../../utils/splitter.ts";

/** A panel that keeps its own size when the splitter is resized. */
export interface SplitterFixedPanelProps {
  fill?: false;

  /**
   * The smallest size of the expanded panel.
   * @default 0
   */
  minSize?: SplitterSize;
  /**
   * The initial size of the panel.
   * @default minSize
   */
  defaultSize?: SplitterSize;

  /**
   * Whether the user can collapse the panel.
   * @default false
   */
  collapsible?: boolean;
  /**
   * The size of the collapsed panel.
   * @default 0
   */
  collapsedSize?: SplitterSize;
}

/** A panel that takes the free space. */
export interface SplitterFillPanelProps {
  /**
   * Whether the panel takes the free space. Several such panels share it.
   * At least one visible panel of a splitter must have it.
   * @default false
   */
  fill: true;

  minSize?: SplitterSize;

  defaultSize?: never;
  collapsible?: never;
  collapsedSize?: never;
}

export type SplitterPanelProps = SplitterFixedPanelProps | SplitterFillPanelProps;

export interface SplitterPanelEmits {
  /**
   * The user has changed the size of the expanded panel. The size is in px.
   * It is not emitted when the panel collapses, or when the window or the splitter is resized.
   */
  resize: [size: number];
}

export interface SplitterPanelSlots {
  default(): any;
}

const collapsed = defineModel<boolean>("collapsed", { default: false });
const props = defineProps<SplitterPanelProps>();
const emit = defineEmits<SplitterPanelEmits>();
defineSlots<SplitterPanelSlots>();

const panels = inject(splitterPanelsKey)!;

const attrs = useAttrs();
const id = useId();
const element = useTemplateRef("panel");
const { remToPx } = useRemToPx();

const { width } = useElementSize(element, undefined, { box: "border-box" });

const size = ref<SplitterSize>(props.defaultSize ?? props.minSize ?? 0);
const share = ref(1);

const style = computed<CSSProperties>(() => {
  const overflow = "hidden";
  const minSize = toCss(props.minSize ?? 0);

  if (props.fill) {
    return { overflow, flex: `${share.value} 1 0px`, minWidth: props.minSize === undefined ? undefined : minSize };
  }

  if (collapsed.value) return { overflow, flex: `0 0 ${toCss(props.collapsedSize ?? 0)}` };

  // The minimum is a part of the basis because an explicit `min-width` would replace the automatic one,
  // which lets a panel with visible overflow grow to fit its content.
  return { overflow, flex: `0 1 max(${minSize}, ${toCss(size.value)})` };
});

function toCss(value: SplitterSize) {
  return typeof value === "number" ? `${value}px` : value;
}

function toPx(value: SplitterSize) {
  return typeof value === "number" ? value : remToPx(Number(value.slice(0, -"rem".length)));
}

function resize(next: PanelSize) {
  if (!props.fill) collapsed.value = next.collapsed;
  // The size stays as it was before the collapse, so that the panel expands back to it.
  if (next.collapsed) return;

  // A zero share would leave the free space empty once the neighboring panel collapses.
  if (props.fill) share.value = Math.max(next.size, 1);

  const rounded = Math.round(next.size);
  // A press without a move must not replace a rem size, because it follows the root font size.
  if (rounded === Math.round(toPx(size.value))) return;

  size.value = rounded;
  emit("resize", rounded);
}

const context: SplitterPanelContext = {
  id,
  label: computed(() => attrs["aria-label"] as string | undefined),

  fill: computed(() => props.fill ?? false),
  collapsed,
  size: width,
  bounds: computed(() => ({
    minSize: toPx(props.minSize ?? 0),
    collapsedSize: props.collapsible ? toPx(props.collapsedSize ?? 0) : undefined,
  })),

  setShare: (value) => (share.value = value),
  resize,
};

onMounted(() => panels.set(element.value!, context));
onBeforeUnmount(() => panels.delete(element.value!));
</script>

<template>
  <div :id="id" ref="panel" data-slot="splitter-panel" :style="style">
    <slot />
  </div>
</template>
