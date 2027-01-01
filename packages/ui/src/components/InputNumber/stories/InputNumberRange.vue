<script setup lang="ts">
import InputNumber from "../InputNumber.vue";
import type { InputNumberProps } from "../InputNumber.vue";

const orientations: NonNullable<InputNumberProps["orientation"]>[] = ["vertical", "horizontal"];
const values = [0, 25, 70, 100];
</script>

<template>
  <div id="input-number-range">
    <template v-for="orientation in orientations" :key="orientation">
      <InputNumber
        v-for="value in values"
        :key="value"
        :model-value="value"
        :min="0"
        :max="100"
        :orientation="orientation"
      />
    </template>

    <!-- There is no fill without both bounds. -->
    <InputNumber :model-value="25" :min="0" />
  </div>
</template>

<style>
#input-number-range {
  display: flex;
  flex-direction: column;
  gap: calc(var(--spacing) * 2);
}
</style>
