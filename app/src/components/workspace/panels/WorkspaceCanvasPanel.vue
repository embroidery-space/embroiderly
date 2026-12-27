<script setup lang="ts">
import { ButtonIcon, Popover, Separator, SplitterPanel, Toggle, ToggleGroup, useConfirm } from "@embroiderly/ui";
import type { ToggleGroupItem } from "@embroiderly/ui";

import { storeToRefs } from "pinia";
import { computed } from "vue";

import { CanvasLayers } from "~/components/canvas/";
import { useI18n } from "~/composables/";
import { DisplayMode } from "~/lib/pattern/";
import { useEditorStateStore, usePatternStore } from "~/stores/";

const editorStateStore = useEditorStateStore();
const patternStore = usePatternStore();

const { canvasPanelCollapsed: collapsed } = storeToRefs(editorStateStore);

const { fluent } = useI18n();
const confirm = useConfirm();

const disabled = computed(() => patternStore.pattern.isNil);

const displayMode = computed({
  get: () => (disabled.value ? undefined : patternStore.pattern.displayMode),
  set: patternStore.setDisplayMode,
});
const displayModeOptions = computed<ToggleGroupItem[]>(() => [
  {
    icon: "stitch-mix",
    tooltip: collapsed.value ? fluent.$t("canvas-view-mix") : undefined,
    label: collapsed.value ? undefined : fluent.$t("canvas-view-mix"),
    value: DisplayMode.Mixed,
    shortcut: "Shift+V-M",
  },
  {
    icon: "stitch-square",
    tooltip: collapsed.value ? fluent.$t("canvas-view-solid") : undefined,
    label: collapsed.value ? undefined : fluent.$t("canvas-view-solid"),
    value: DisplayMode.Solid,
    shortcut: "Shift+V-S",
  },
  {
    icon: "stitch-full",
    tooltip: collapsed.value ? fluent.$t("canvas-view-stitches") : undefined,
    label: collapsed.value ? undefined : fluent.$t("canvas-view-stitches"),
    value: DisplayMode.Stitches,
    shortcut: "Shift+V-X",
  },
]);

const showSymbols = computed({
  get: () => (disabled.value ? undefined : patternStore.pattern.showSymbols),
  set: patternStore.showSymbols,
});
const showGrid = computed({
  get: () => (disabled.value ? undefined : patternStore.pattern.showGrid),
  set: patternStore.showGrid,
});
const showRulers = computed({
  get: () => (disabled.value ? undefined : patternStore.pattern.showRulers),
  set: patternStore.showRulers,
});

async function handleRemoveLayer(index: number) {
  const layer = patternStore.pattern.layers.get(index);
  const layerName = layer!.name || fluent.$t("canvas-layers-placeholder", { index: layer!.index + 1 });

  const accepted = await confirm.open(fluent.$ta("canvas-layers-remove-confirm", { name: layerName })).result;
  if (!accepted) return;

  patternStore.removeLayer(index);
  if (editorStateStore.selectedLayerIndex === index) {
    editorStateStore.selectedLayerIndex = patternStore.pattern.layers.positions[0]!;
  }
}
</script>

<template>
  <SplitterPanel
    v-model:collapsed="collapsed"
    collapsible
    min-size="12rem"
    :default-size="editorStateStore.canvasPanelSize"
    collapsed-size="2.25rem"
    tabindex="-1"
    :class="$style.panel"
    @resize="editorStateStore.canvasPanelSize = $event"
  >
    <div :class="$style.root">
      <ToggleGroup
        v-model="displayMode"
        :items="displayModeOptions"
        :disabled="disabled"
        :delay-duration="200"
        :tooltip-options="{ side: 'left' }"
        orientation="vertical"
      />

      <Separator />

      <Toggle
        v-model="showSymbols"
        shortcut="Shift+S"
        icon="symbols"
        :tooltip="collapsed ? $t('canvas-symbols') : undefined"
        :label="collapsed ? undefined : fluent.$t('canvas-symbols')"
        :disabled="disabled"
        :delay-duration="200"
        :tooltip-options="{ side: 'left' }"
      />
      <Toggle
        v-model="showGrid"
        shortcut="Shift+G"
        icon="grid"
        :tooltip="collapsed ? $t('canvas-grid') : undefined"
        :label="collapsed ? undefined : $t('canvas-grid')"
        :disabled="disabled"
        :delay-duration="200"
        :tooltip-options="{ side: 'left' }"
      />
      <Toggle
        v-model="showRulers"
        shortcut="Shift+R"
        icon="rulers"
        :tooltip="collapsed ? $t('canvas-rulers') : undefined"
        :label="collapsed ? undefined : $t('canvas-rulers')"
        :disabled="disabled"
        :delay-duration="200"
        :tooltip-options="{ side: 'left' }"
      />

      <Separator />

      <CanvasLayers
        v-if="!collapsed"
        v-model="editorStateStore.selectedLayerIndex"
        :layers="patternStore.pattern.layers.itemsInVisualOrder"
        :disabled="disabled"
        :class="$style.layers"
        @add-layer="patternStore.addLayer"
        @remove-layer="handleRemoveLayer"
        @rename-layer="patternStore.renameLayer"
        @toggle-layer-visibility="patternStore.updateLayerVisibility"
        @move-layer="patternStore.moveLayer"
      />
      <Popover v-else pinned side="left" align="start">
        <template #default="{ open }">
          <ButtonIcon
            color="neutral"
            :variant="open ? 'soft' : 'ghost'"
            :icon="open ? 'close' : 'layers'"
            :disabled="disabled"
            :tooltip="$t('canvas-layers')"
            :tooltip-options="{ side: 'left' }"
          />
        </template>

        <template #content>
          <div :class="$style.popover">
            <CanvasLayers
              v-model="editorStateStore.selectedLayerIndex"
              :layers="patternStore.pattern.layers.itemsInVisualOrder"
              :disabled="disabled"
              :class="$style.popoverLayers"
              @add-layer="patternStore.addLayer"
              @remove-layer="handleRemoveLayer"
              @rename-layer="patternStore.renameLayer"
              @toggle-layer-visibility="patternStore.updateLayerVisibility"
              @move-layer="patternStore.moveLayer"
            />
          </div>
        </template>
      </Popover>
    </div>
  </SplitterPanel>
</template>

<style module>
.panel {
  min-width: min-content;
  height: 100%;
}

.root {
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: calc(var(--spacing) * 1);

  height: 100%;
  padding: calc(var(--spacing) * 1);
}

.layers {
  flex-grow: 1;
}

.popover {
  display: flex;

  width: calc(var(--spacing) * 64);
  height: 41.5vh;
  padding: calc(var(--spacing) * 1);
}

.popover-layers {
  width: 100%;
}
</style>
