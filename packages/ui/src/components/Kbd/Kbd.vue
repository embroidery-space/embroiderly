<script setup lang="ts">
export interface KbdProps {
  /** The value to display. */
  value: string;
}

defineProps<KbdProps>();
</script>

<template>
  <kbd data-slot="kbd" :class="[$style.kbd]">
    {{ value }}
  </kbd>
</template>

<style module>
.kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  min-width: calc(var(--spacing) * 4);
  height: calc(var(--spacing) * 4);

  padding-inline: calc(var(--spacing) * 1);
  border-radius: var(--radius-sm);

  font-family: var(--font-sans);

  font-size: 0.625rem;
  font-weight: 500;
  color: var(--text-color-default);

  background-color: var(--background-color-default);
  box-shadow: inset 0 0 0 1px var(--border-color-accented);
}
</style>
