<script setup lang="ts">
import { ref } from "vue";

import Splitter from "../Splitter.vue";
import SplitterPanel from "../SplitterPanel.vue";

defineEmits<{ resize: [panel: "left" | "right", size: number] }>();

const leftCollapsed = ref(false);
const rightCollapsed = ref(true);
</script>

<template>
  <div id="splitter-collapsible">
    <Splitter>
      <SplitterPanel
        v-model:collapsed="leftCollapsed"
        aria-label="Left panel"
        collapsible
        :min-size="100"
        default-size="7.5rem"
        collapsed-size="2rem"
        class="splitter-collapsible-panel"
        @resize="$emit('resize', 'left', $event)"
      >
        {{ leftCollapsed ? "L" : "Left" }}
      </SplitterPanel>
      <SplitterPanel fill :min-size="50" class="splitter-collapsible-panel">Main</SplitterPanel>
      <SplitterPanel
        v-model:collapsed="rightCollapsed"
        aria-label="Right panel"
        collapsible
        :min-size="100"
        collapsed-size="2rem"
        class="splitter-collapsible-panel"
        @resize="$emit('resize', 'right', $event)"
      >
        {{ rightCollapsed ? "R" : "Right" }}
      </SplitterPanel>
    </Splitter>
  </div>
</template>

<style>
#splitter-collapsible {
  width: calc(var(--spacing) * 96);
  height: calc(var(--spacing) * 96);

  & > [data-slot="splitter"] {
    border: 1px solid var(--border-color-default);
    border-radius: var(--radius-sm);
  }
}

.splitter-collapsible-panel {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
