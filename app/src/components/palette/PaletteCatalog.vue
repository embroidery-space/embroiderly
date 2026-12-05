<script setup lang="ts">
import { Button, ContextMenu, DropdownMenu, useConfirm, useToast } from "@embroiderly/ui";
import type { ContextMenuItem, DropdownMenuItem } from "@embroiderly/ui";

import { useFuse } from "@vueuse/integrations/useFuse";
import { useTemplateRef, ref, computed, shallowRef } from "vue";
import type { Ref } from "vue";

import { useEditor, useFilePicker, useI18n } from "~/composables/";
import { BrandPaletteItem, PaletteItem, PaletteSettings } from "~/lib/pattern/";
import { LoggerService, MetricsService } from "~/services/";

import { PaletteSection, PaletteList, PaletteListItem, PaletteSelect } from ".";

const { palette, canReplace = false } = defineProps<{
  palette: readonly PaletteItem[];
  /** Whether a palette item is selected, so its color can be replaced. */
  canReplace?: boolean;
}>();
const emit = defineEmits<{
  addPaletteItem: [palitem: PaletteItem];
  removePaletteItem: [palindex: number];
  replacePaletteItem: [thread: BrandPaletteItem];
}>();

const PALETTE_CATALOG_DISPLAY_SETTINGS = new PaletteSettings({
  columnsNumber: 4,
  colorOnly: false,
  showStitchSymbols: false,
  stitchSymbolsOnContrastBackground: false,
  showColorBrands: false,
  showColorNumbers: true,
  showColorNames: false,
});

const confirm = useConfirm();
const filePicker = useFilePicker();
const { files } = useEditor();
const { fluent } = useI18n();
const toast = useToast();

const paletteSelect = useTemplateRef("palette-select");

const searchQuery = ref("");
const selectedPalette: Ref<BrandPaletteItem[]> = shallowRef([]);
const { results } = useFuse(searchQuery, selectedPalette, {
  matchAllWhenSearchEmpty: true,
  fuseOptions: {
    keys: ["number", "name"],
    threshold: 0, // Exact match.
    ignoreLocation: true, // Anywhere in the string.
    ignoreFieldNorm: true, // Range both short and long values similarly.
    ignoreDiacritics: true,
  },
});

const paletteCatalogMenuOptions = computed<DropdownMenuItem[]>(() => [
  {
    label: fluent.$t("palette-catalog-menu-import-palettes"),
    onSelect: importPalettes,
    loading: importingPalettes.value,
  },
]);

const importingPalettes = ref(false);
async function importPalettes() {
  const handles = await filePicker.open({
    multiple: true,
    types: filePicker.filters.palette,
    id: filePicker.ids.palette,
  });
  if (!handles) return;

  try {
    importingPalettes.value = true;

    const fileEntries = await Promise.all(
      handles.map(async (handle) => {
        const file = await handle.getFile();
        return { name: file.name, data: new Uint8Array(await file.arrayBuffer()) };
      }),
    );
    const { failedFiles } = await files.importPalettes(fileEntries);
    MetricsService.capturePalettesImported(
      fileEntries.map((file) => file.name),
      failedFiles.length,
    );

    await paletteSelect.value!.loadPalettesList();

    if (failedFiles.length) {
      confirm.open(
        fluent.$ta("palette-catalog-import-failed-files", {
          failedFilesList: failedFiles.map((file) => `- ${file}`).join("\n"),
        }),
      );
    } else toast.add({ title: fluent.$t("palette-catalog-import-success"), color: "success" });
  } catch (err) {
    LoggerService.error(`Failed to import palettes: ${err}`);
    toast.add({ title: fluent.$t("palette-catalog-import-failure"), color: "error" });
  } finally {
    importingPalettes.value = false;
  }
}

/** A catalog color which was right-clicked last. */
const contextMenuTarget = shallowRef<BrandPaletteItem>();
const contextMenuOptions = computed<ContextMenuItem[][]>(() => [
  [
    {
      label: fluent.$t("palette-catalog-ctx-menu-replace-color"),
      disabled: !canReplace || !contextMenuTarget.value,
      onSelect: () => {
        if (contextMenuTarget.value) emit("replacePaletteItem", contextMenuTarget.value);
      },
    },
  ],
]);

function handlePaletteCatalogOptionDoubleClick(option: BrandPaletteItem) {
  const palindex = palette.findIndex((palitem) => palitem.brand === option.brand && palitem.number === option.number);
  if (palindex === -1) emit("addPaletteItem", option);
  else emit("removePaletteItem", palindex);
}
</script>

<template>
  <PaletteSection :title="$t('palette-catalog')">
    <ContextMenu :items="contextMenuOptions">
      <PaletteList
        v-model:filter-value="searchQuery"
        :model-value="palette.map((pi) => ({ brand: pi.brand, number: pi.number }))"
        :options="results.map((r) => r.item)"
        :option-value="(pi) => ({ brand: pi.brand, number: pi.number })"
        :display-settings="PALETTE_CATALOG_DISPLAY_SETTINGS"
        :filter-input="{ ...$ta('palette-catalog-search') }"
        multiple
        @option-dblclick="({ palitem }) => handlePaletteCatalogOptionDoubleClick(palitem)"
        @option-contextmenu="({ palitem }) => (contextMenuTarget = palitem)"
      >
        <template #header>
          <div :class="$style.header" @contextmenu.stop.prevent>
            <PaletteSelect ref="palette-select" variant="outline" @palette-loaded="selectedPalette = $event" />

            <DropdownMenu :items="paletteCatalogMenuOptions" :content="{ align: 'end' }">
              <Button
                :aria-label="$t('palette-catalog-menu')"
                :loading="importingPalettes"
                color="neutral"
                variant="outline"
                icon="menu"
              />
            </DropdownMenu>
          </div>
        </template>

        <template #option="{ option, displaySettings }">
          <PaletteListItem
            :palette-item="option"
            :selected="palette.some((palitem) => palitem.brand === option.brand && palitem.number === option.number)"
            :display-settings="displaySettings"
          />
        </template>
      </PaletteList>
    </ContextMenu>
  </PaletteSection>
</template>

<style module>
.header {
  display: flex;
  column-gap: calc(var(--spacing) * 1);

  > [data-slot="root"] {
    width: 100%;
  }
}
</style>
