<script setup lang="ts">
import InputTags from "../InputTags.vue";

defineOptions({ inheritAttrs: false });
</script>

<template>
  <div style="width: var(--container-xs)">
    <InputTags v-bind="$attrs" />
  </div>
</template>
