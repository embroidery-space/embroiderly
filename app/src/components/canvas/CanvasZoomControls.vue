<script lang="ts" setup>
import { Button, DropdownMenu, FormFieldGroup, InputNumber, useShortcuts } from "@embroiderly/ui";
import type { DropdownMenuItem } from "@embroiderly/ui";

import { clamp } from "es-toolkit";
import { computed, ref, watch } from "vue";

import { useI18n } from "~/composables/";
import type { ZoomState } from "~/lib/types/";

const { modelValue: zoom, disabled = false } = defineProps<{
  modelValue: ZoomState;
  disabled?: boolean;
}>();
const emit = defineEmits<{
  "update:model-value": [ZoomState];
}>();

const { fluent } = useI18n();

const lastNumericZoom = ref(typeof zoom === "number" ? zoom : 100);
watch(
  () => zoom,
  (value) => {
    if (typeof value === "number") {
      lastNumericZoom.value = value;
    }
  },
  { immediate: true },
);

const zoomOptions = computed<DropdownMenuItem[]>(() => [
  { label: fluent.$t("canvas-zoom-fit"), shortcut: "Control+0", onSelect: () => emit("update:model-value", "fit") },
  { label: fluent.$t("canvas-zoom-fit-width"), onSelect: () => emit("update:model-value", "fit-width") },
  { label: fluent.$t("canvas-zoom-fit-height"), onSelect: () => emit("update:model-value", "fit-height") },
]);

function stepZoom(direction: 1 | -1) {
  if (disabled) return;
  emit("update:model-value", clamp(lastNumericZoom.value + direction * 10, 1, 100));
}

// The step buttons of the input only work on a click, so the shortcuts are bound here.
useShortcuts(() => ({
  "Control+=": () => stepZoom(1),
  "Control+-": () => stepZoom(-1),
}));
</script>

<template>
  <div :class="$style.root">
    <FormFieldGroup :class="$style.zoom">
      <InputNumber
        :model-value="lastNumericZoom"
        orientation="horizontal"
        variant="outline"
        :min="1"
        :max="100"
        :step="10"
        :increment="{ label: $t('canvas-zoom-in') }"
        :decrement="{ label: $t('canvas-zoom-out') }"
        :disabled="disabled"
        :class="$style.input"
        @update:model-value="typeof $event === 'number' && emit('update:model-value', $event)"
      />

      <DropdownMenu :items="zoomOptions" :content="{ align: 'end' }" :disabled="disabled">
        <Button color="neutral" variant="outline" size="sm" icon="chevron-down" :disabled="disabled" />
      </DropdownMenu>
    </FormFieldGroup>
  </div>
</template>

<style module>
.root {
  display: flex;
  align-items: center;
}

.zoom {
  flex-grow: 1;
}

/* Make the input a bit smaller. */
.input {
  padding-block: calc(var(--spacing) * 1);

  font-size: var(--text-xs);
}
</style>
