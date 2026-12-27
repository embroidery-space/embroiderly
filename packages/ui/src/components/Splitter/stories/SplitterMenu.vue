<script setup lang="ts">
import DropdownMenu from "../../DropdownMenu/DropdownMenu.vue";
import Splitter from "../Splitter.vue";
import SplitterPanel from "../SplitterPanel.vue";

defineEmits<{ select: []; resize: [size: number] }>();
</script>

<template>
  <div style="width: 384px; height: 200px">
    <Splitter>
      <SplitterPanel aria-label="Side panel" :default-size="60" @resize="$emit('resize', $event)">
        <DropdownMenu :items="[{ label: 'A menu item wider than the panel', onSelect: () => $emit('select') }]">
          <button>Menu</button>
        </DropdownMenu>
      </SplitterPanel>
      <SplitterPanel fill>Main</SplitterPanel>
    </Splitter>
  </div>
</template>
