<script setup lang="ts">
import Splitter from "../Splitter.vue";
import SplitterPanel from "../SplitterPanel.vue";

const { width = 384, showSecond = true } = defineProps<{ width?: number; showSecond?: boolean }>();
</script>

<template>
  <div :style="{ width: `${width}px`, height: '200px' }">
    <Splitter>
      <SplitterPanel fill min-size="6rem" aria-label="First panel">First</SplitterPanel>
      <SplitterPanel v-show="showSecond" fill min-size="6rem">Second</SplitterPanel>
    </Splitter>
  </div>
</template>
