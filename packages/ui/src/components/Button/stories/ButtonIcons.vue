<script setup lang="ts">
import Button from "../Button.vue";
</script>

<template>
  <div id="button-icons">
    <Button icon="rocket">Icon</Button>
    <Button trailing-icon="rocket">Trailing Icon</Button>
    <Button icon="rocket" trailing-icon="rocket">Both Icons</Button>

    <Button loading>Loading</Button>
    <Button icon="rocket" loading>Loading with Icon</Button>
    <Button trailing-icon="rocket" loading>Loading with Trailing Icon</Button>

    <Button square icon="rocket" href="https://example.com" aria-label="External link" />
  </div>
</template>

<style>
#button-icons {
  display: grid;
  grid-template-columns: repeat(3, max-content);
  gap: calc(var(--spacing) * 2);
  place-items: center start;
}
</style>
