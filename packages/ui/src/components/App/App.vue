<script setup lang="ts">
import { ConfigProvider } from "reka-ui";
import { provide, toRef, useId } from "vue";

import { localeInjectionKey } from "../../composables/useLocale.ts";
import { provideShortcutsContext } from "../../composables/useShortcuts.ts";
import type { ShortcutsOptions } from "../../composables/useShortcuts.ts";
import { locales } from "../../locales/index.ts";
import Toaster from "../Toast/Toaster.vue";

import OverlayProvider from "./OverlayProvider.vue";

export interface AppProps {
  /** Shortcuts options. */
  shortcuts?: ShortcutsOptions;

  /**
   * The locale to use for the application.
   * @default "en"
   */
  locale?: string;
}

export interface AppSlots {
  default(): any;
}

const props = withDefaults(defineProps<AppProps>(), {
  locale: "en",
});
defineSlots<AppSlots>();

provideShortcutsContext(() => props.shortcuts);

const locale = toRef(() => locales[props.locale]!);
provide(localeInjectionKey, locale);
</script>

<template>
  <ConfigProvider :dir="locale.dir" :locale="locale.code" :translations="locale.messages.a11y" :use-id="useId">
    <slot />

    <OverlayProvider />
    <Toaster />
  </ConfigProvider>
</template>
