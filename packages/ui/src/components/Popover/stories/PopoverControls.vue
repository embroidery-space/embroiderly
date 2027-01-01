<script setup lang="ts">
import Button from "../../Button/Button.vue";
import Input from "../../Input/Input.vue";
import Popover from "../Popover.vue";

defineOptions({ inheritAttrs: false });
</script>

<template>
  <div id="popover-controls">
    <p>Outside</p>

    <Popover v-bind="$attrs">
      <Button label="Open Popover" />

      <template #content="{ close }">
        <div class="popover-controls-content">
          <Input aria-label="Name" />
          <Button label="Close" @click="close" />
        </div>
      </template>
    </Popover>
  </div>
</template>

<style>
#popover-controls {
  min-width: calc(var(--spacing) * 128);
  min-height: calc(var(--spacing) * 64);
}

.popover-controls-content {
  display: flex;
  gap: calc(var(--spacing) * 2);

  padding: calc(var(--spacing) * 2);
}
</style>
