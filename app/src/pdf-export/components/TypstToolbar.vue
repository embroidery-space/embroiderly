<script setup lang="ts">
import { Button, ButtonIcon, DropdownMenu, Popover, Separator, useConfirm } from "@embroiderly/ui";

import { computed } from "vue";

import { useI18n } from "~/composables/";

import TypstImageForm from "./TypstImageForm.vue";
import TypstLinkForm from "./TypstLinkForm.vue";
import TypstTableForm from "./TypstTableForm.vue";

defineProps<{
  currentSelection?: string;
  images?: string[];
}>();
const emit = defineEmits<{
  "toggle-heading": [level: number];

  "toggle-bold-text": [];
  "toggle-italic-text": [];
  "toggle-underlined-text": [];

  "toggle-bulleted-list": [];
  "toggle-numbered-list": [];

  "insert-link": [url: string, displayText?: string];
  "insert-image": [fileName: string, alt?: string];
  "insert-table": [columns: string[], rows: number];

  "attach-pattern-oxs": [];
}>();

const confirm = useConfirm();
const { fluent } = useI18n();

const headerItems = computed(() =>
  [1, 2, 3, 4, 5, 6].map((level) => ({
    icon: "format-h" + level,
    label: fluent.$t("pdf-export-format-heading-n", { level }),
    onSelect: () => emit("toggle-heading", level),
  })),
);

async function attachPatternOxs() {
  const accepted = await confirm.open(fluent.$ta("pdf-export-format-attach-pattern-oxs-confirmation")).result;
  if (accepted) emit("attach-pattern-oxs");
}
</script>

<template>
  <div :class="$style.root">
    <DropdownMenu :items="headerItems">
      <Button variant="ghost" color="neutral" trailing-icon="chevron-down" :label="$t('pdf-export-format-heading')" />
    </DropdownMenu>

    <Separator orientation="vertical" />

    <ButtonIcon
      variant="ghost"
      color="neutral"
      icon="format-bold"
      :tooltip="$t('pdf-export-format-bold')"
      @click="emit('toggle-bold-text')"
    />
    <ButtonIcon
      variant="ghost"
      color="neutral"
      icon="format-italic"
      :tooltip="$t('pdf-export-format-italic')"
      @click="emit('toggle-italic-text')"
    />
    <ButtonIcon
      variant="ghost"
      color="neutral"
      icon="format-underlined"
      :tooltip="$t('pdf-export-format-underlined')"
      @click="emit('toggle-underlined-text')"
    />

    <Separator orientation="vertical" />

    <ButtonIcon
      variant="ghost"
      color="neutral"
      icon="format-list-bulleted"
      :tooltip="$t('pdf-export-format-bulleted-list')"
      @click="emit('toggle-bulleted-list')"
    />
    <ButtonIcon
      variant="ghost"
      color="neutral"
      icon="format-list-numbered"
      :tooltip="$t('pdf-export-format-numbered-list')"
      @click="emit('toggle-numbered-list')"
    />

    <Separator orientation="vertical" />

    <Popover pinned>
      <template #default="{ open }">
        <ButtonIcon
          color="neutral"
          :variant="open ? 'soft' : 'ghost'"
          :icon="open ? 'close' : 'format-link'"
          :tooltip="$t('pdf-export-format-link')"
        />
      </template>

      <template #content="{ close }">
        <TypstLinkForm
          :current-selection="currentSelection"
          @submit="
            (url, displayText) => {
              emit('insert-link', url, displayText);
              close();
            }
          "
        />
      </template>
    </Popover>

    <Popover pinned>
      <template #default="{ open }">
        <ButtonIcon
          color="neutral"
          :variant="open ? 'soft' : 'ghost'"
          :icon="open ? 'close' : 'format-image'"
          :tooltip="$t('pdf-export-format-image')"
        />
      </template>

      <template #content="{ close }">
        <TypstImageForm
          :images="images"
          @submit="
            (fileName, alt) => {
              emit('insert-image', fileName, alt);
              close();
            }
          "
        />
      </template>
    </Popover>

    <Popover pinned>
      <template #default="{ open }">
        <ButtonIcon
          color="neutral"
          :variant="open ? 'soft' : 'ghost'"
          :icon="open ? 'close' : 'format-table'"
          :tooltip="$t('pdf-export-format-table')"
        />
      </template>

      <template #content="{ close }">
        <TypstTableForm
          @submit="
            (columns, rows) => {
              emit('insert-table', columns, rows);
              close();
            }
          "
        />
      </template>
    </Popover>

    <Separator orientation="vertical" />

    <ButtonIcon
      variant="ghost"
      color="neutral"
      icon="format-attach-pattern-oxs"
      :tooltip="$t('pdf-export-format-attach-pattern-oxs')"
      @click="attachPatternOxs"
    />
  </div>
</template>

<style module>
.root {
  display: flex;
  gap: calc(var(--spacing) * 1);

  height: 100%;
  min-height: 0;
}
</style>
