import { withPwa } from "@vite-pwa/vitepress";
import { defineConfig } from "vitepress";
import llmstxt from "vitepress-plugin-llms";

import * as locales from "./locales/index.ts";
import { betterAnchors } from "./plugins/index.ts";

const HOSTNAME = "https://docs.embroiderly.niusia.me";

const LANGUAGES = ["en", "uk"];
const LANGUAGE_PREFIX_REGEXP = new RegExp(`^(${LANGUAGES.join("|")})/`, "u");

const config = defineConfig({
  cleanUrls: true,
  lastUpdated: true,

  markdown: {
    typographer: true,
    image: { lazyLoad: true },
    config(md) {
      md.use(betterAnchors);
    },
  },

  locales: {
    ...locales.docsEn,
    ...locales.docsUk,
  },

  rewrites: {
    "en/:rest*": ":rest*",
  },

  themeConfig: {
    siteTitle: "Embroiderly Docs",
    logo: {
      light: "/app-logo.dark.svg",
      dark: "/app-logo.light.svg",
      alt: "Embroiderly Logo",
    },

    externalLinkIcon: true,
    lastUpdated: {
      formatOptions: {
        forceLocale: true,
        dateStyle: "long",
        timeStyle: "short",
      },
    },

    search: {
      provider: "local",
      options: {
        locales: {
          ...locales.searchEn,
          ...locales.searchUk,
        },
        async _render(src, env, md) {
          const html = await md.renderAsync(src, env);

          const relativePath = env.relativePath.replace(LANGUAGE_PREFIX_REGEXP, "");
          if (relativePath.startsWith("resources/")) return "";

          return html;
        },
      },
    },
  },

  pwa: {
    registerType: "autoUpdate",
    manifest: {
      name: "Embroiderly Docs",
      short_name: "Embroiderly Docs",
      description: "A free, open-source, cross-platform desktop application for designing cross-stitch patterns.",
      theme_color: undefined,
    },
    pwaAssets: {
      preset: "minimal-2023",
      overrideManifestIcons: true,
    },
    generateSW: {
      globPatterns: ["**/*.{js,css,html,ico,png,svg,json,xml,pdf,txt,woff2}"],
    },
  },

  sitemap: {
    hostname: HOSTNAME,
  },

  vite: {
    plugins: [
      llmstxt({
        workDir: "en/",
        domain: HOSTNAME,
        ignoreFiles: ["resources/**/*"],
      }),
    ],
  },
});
export default withPwa(config);
