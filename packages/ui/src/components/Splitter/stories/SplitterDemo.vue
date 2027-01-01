<script setup lang="ts">
import Splitter from "../Splitter.vue";
import SplitterPanel from "../SplitterPanel.vue";
</script>

<template>
  <div id="splitter-demo">
    <Splitter>
      <SplitterPanel min-size="6rem" default-size="8rem" class="splitter-demo-panel">Panel 1</SplitterPanel>
      <SplitterPanel fill min-size="6rem" class="splitter-demo-panel">Panel 2</SplitterPanel>
    </Splitter>
  </div>
</template>

<style>
#splitter-demo {
  width: calc(var(--spacing) * 96);
  height: calc(var(--spacing) * 96);

  & > [data-slot="splitter"] {
    border: 1px solid var(--border-color-default);
    border-radius: var(--radius-sm);
  }
}

.splitter-demo-panel {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
