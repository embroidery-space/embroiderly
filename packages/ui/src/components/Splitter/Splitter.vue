<script setup lang="ts">
import { Comment, computed, Fragment, onMounted, provide, shallowReactive, vShow } from "vue";
import type { VNode } from "vue";

import { splitterPanelsKey } from "../../composables/useSplitter.ts";
import type { SplitterPanelContext } from "../../composables/useSplitter.ts";

import SplitterHandle from "./SplitterHandle.vue";

export interface SplitterSlots {
  default(): any;
}

const slots = defineSlots<SplitterSlots>();

const children = computed(() => flattenChildren(slots.default?.() ?? []));

const panels = shallowReactive(new Map<Element, SplitterPanelContext>());
provide(splitterPanelsKey, panels);

function flattenChildren(vnodes: VNode[]): VNode[] {
  return vnodes.flatMap((vnode) => {
    if (vnode.type === Comment) return [];
    if (vnode.type === Fragment && Array.isArray(vnode.children)) return flattenChildren(vnode.children as VNode[]);
    return [vnode];
  });
}

function isVNodeVisible(vnode: VNode) {
  const show = vnode.dirs?.find(({ dir }) => dir === vShow);
  return !show || Boolean(show.value);
}

onMounted(() => {
  if (import.meta.env.DEV && ![...panels.values()].some((panel) => panel.fill.value)) {
    // oxlint-disable-next-line no-console
    console.warn("[Splitter] No panel has the `fill` prop, so nothing takes the free space.");
  }
});
</script>

<template>
  <div data-slot="splitter" :class="$style.splitter">
    <template v-for="(child, index) in children" :key="index">
      <component :is="child" />
      <SplitterHandle
        v-if="index < children.length - 1 && isVNodeVisible(child) && isVNodeVisible(children[index + 1]!)"
      />
    </template>
  </div>
</template>

<style module>
.splitter {
  overflow: hidden;
  display: flex;

  width: 100%;
  height: 100%;
}
</style>
