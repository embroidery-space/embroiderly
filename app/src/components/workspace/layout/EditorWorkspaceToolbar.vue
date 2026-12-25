<script lang="ts" setup>
import { Separator, SplitToggle, Toolbar, useRemToPx, useShortcuts } from "@embroiderly/ui";
import type { SplitToggleProps } from "@embroiderly/ui";

import { computed } from "vue";

import { useToolItems } from "~/composables/";
import { tools } from "~/lib/tools/";
import { useSettingsStore } from "~/settings/";
import { useEditorStateStore, usePatternStore } from "~/stores/";

export interface EditorWorkspaceToolbarProps {
  /** Whether the toolbar is disabled. */
  disabled?: boolean;
}

const { disabled } = defineProps<EditorWorkspaceToolbarProps>();

const editorStateStore = useEditorStateStore();
const patternStore = usePatternStore();
const settingsStore = useSettingsStore();

const { remToPx } = useRemToPx();

const selectionColor = computed(() => {
  if (!settingsStore.other.usePaletteItemColorForStitchTools) return undefined;

  const palindex = editorStateStore.selectedPaletteItemIndex;
  if (patternStore.pattern.isNil || palindex === undefined) return undefined;

  return patternStore.pattern.palette.items[palindex]?.hex;
});

const splitToggleProps = computed<Partial<SplitToggleProps>>(() => ({
  disabled,
  delayDuration: 200,
  tooltipOptions: { side: "right" },
  dropdownOptions: { side: "right", align: "start", alignOffset: remToPx(-0.25) },
}));

const { fullstitches, petitestitches, halfstitches, quarterstitches, linestitches, nodestitches, eraser, cursor } =
  useToolItems();

// Define shorter key sequences for enabling top-left and bottom-left positional stitch tools if the user hasn't typed the full shortcut.
useShortcuts({
  "P-T": () => (editorStateStore.selectedTool = tools.PetiteStitchTL),
  "P-B": () => (editorStateStore.selectedTool = tools.PetiteStitchBL),

  "Q-T": () => (editorStateStore.selectedTool = tools.QuarterStitchTL),
  "Q-B": () => (editorStateStore.selectedTool = tools.QuarterStitchBL),
});
</script>

<template>
  <Toolbar
    orientation="vertical"
    :aria-label="$t('palette-toolbar')"
    :class="[$style.root, selectionColor && $style.hasSelectionColor]"
  >
    <SplitToggle v-model="editorStateStore.selectedTool" v-bind="splitToggleProps" :items="fullstitches" />
    <SplitToggle v-model="editorStateStore.selectedTool" v-bind="splitToggleProps" :items="petitestitches" />
    <SplitToggle v-model="editorStateStore.selectedTool" v-bind="splitToggleProps" :items="halfstitches" />
    <SplitToggle v-model="editorStateStore.selectedTool" v-bind="splitToggleProps" :items="quarterstitches" />
    <SplitToggle v-model="editorStateStore.selectedTool" v-bind="splitToggleProps" :items="linestitches" />
    <SplitToggle v-model="editorStateStore.selectedTool" v-bind="splitToggleProps" :items="nodestitches" />

    <Separator decorative />

    <SplitToggle
      v-model="editorStateStore.selectedTool"
      v-bind="splitToggleProps"
      :items="eraser"
      :class="$style.uncoloredTool"
    />
    <SplitToggle
      v-model="editorStateStore.selectedTool"
      v-bind="splitToggleProps"
      :items="cursor"
      :class="$style.uncoloredTool"
    />
  </Toolbar>
</template>

<style module>
.root {
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: calc(var(--spacing) * 1);

  height: 100%;
}

/* A stitch tool takes the color of the palette item that it draws with. */
.root.has-selection-color
  > :not(.uncolored-tool)
  [data-slot="split-toggle-button"][aria-pressed="true"]:not(:disabled) {
  color: v-bind("selectionColor");
}
</style>
