<script setup lang="ts">
import Tree from "../Tree.vue";
import type { TreeItem } from "../Tree.vue";

const items: TreeItem[] = [{ label: "Parent", defaultExpanded: true, children: [{ label: "Child" }] }];
</script>

<template>
  <Tree :items="items">
    <template #item-trailing="{ level }">
      <input v-if="level === 1" type="text" aria-label="Name" />
    </template>
  </Tree>
</template>
