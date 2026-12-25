<script setup lang="ts">
import Separator from "../../Separator/Separator.vue";
import SplitToggle from "../../SplitToggle/SplitToggle.vue";
import Toggle from "../../Toggle/Toggle.vue";
import Toolbar from "../Toolbar.vue";
import type { ToolbarProps } from "../Toolbar.vue";

defineProps<ToolbarProps>();

const items = [
  { label: "Full Stitch", icon: "stitch-full", value: "full" },
  { label: "Half Stitch", icon: "stitch-half", value: "half" },
];
</script>

<template>
  <Toolbar :orientation="orientation" aria-label="Tools" :class="['toolbar-demo', `is-${orientation}`]">
    <Toggle icon="visibility" tooltip="Symbols" />
    <Toggle icon="grid" tooltip="Grid" disabled />
    <Separator :orientation="orientation === 'vertical' ? 'horizontal' : 'vertical'" />
    <SplitToggle
      model-value="full"
      :items="items"
      :dropdown-options="{ side: orientation === 'vertical' ? 'right' : 'bottom' }"
    />
  </Toolbar>
</template>

<style>
.toolbar-demo {
  display: flex;
  gap: calc(var(--spacing) * 1);

  width: max-content;

  &.is-vertical {
    flex-direction: column;
  }

  &.is-horizontal {
    height: calc(var(--spacing) * 7);
  }
}
</style>
