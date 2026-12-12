<script lang="ts" setup>
export interface BlockUIProps {
  blocked?: boolean;
}

export interface BlockUISlots {
  default(): any;
}

defineProps<BlockUIProps>();
defineSlots<BlockUISlots>();
</script>

<template>
  <div :aria-busy="blocked" data-slot="block-ui" :class="$style.blockUi">
    <slot />
    <div v-if="blocked" data-slot="block-ui-mask" :class="$style.blockUiMask" />
  </div>
</template>

<style module>
.block-ui {
  position: relative;
}

.block-ui-mask {
  position: absolute;
  top: 0;
  left: 0;

  width: 100%;
  height: 100%;

  background-color: color-mix(in oklab, var(--color-black) 50%, transparent);
}
</style>
