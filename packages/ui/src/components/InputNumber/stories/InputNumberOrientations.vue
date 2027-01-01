<script setup lang="ts">
import InputNumber from "../InputNumber.vue";
import type { InputNumberProps } from "../InputNumber.vue";

const orientations: NonNullable<InputNumberProps["orientation"]>[] = ["vertical", "horizontal"];
</script>

<template>
  <div id="input-number-orientations">
    <template v-for="orientation in orientations" :key="orientation">
      <InputNumber :model-value="3" :orientation="orientation" :placeholder="`Orientation: ${orientation}`" />
    </template>

    <InputNumber :model-value="3" orientation="horizontal" :increment="false" />
    <InputNumber :model-value="3" orientation="horizontal" :decrement="false" />
    <InputNumber :model-value="3" orientation="horizontal" :max="3" />
  </div>
</template>

<style>
#input-number-orientations {
  display: flex;
  flex-direction: column;
  gap: calc(var(--spacing) * 2);
}
</style>
