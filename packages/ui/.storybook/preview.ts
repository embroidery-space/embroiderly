import addonDocs from "@storybook/addon-docs";
import addonVitest from "@storybook/addon-vitest";
import { definePreview, setup } from "@storybook/vue3-vite";
import addonVis from "storybook-addon-vis";

import App from "../src/components/App/App.vue";

import Placeholder from "./components/Placeholder.vue";
import DocsTemplate from "./DocsTemplate.mdx";

import "../src/index.css";

let appCount = 0;

setup((app) => {
  // The docs page runs each story as its own app, so without a prefix `useId` repeats IDs and anchor names across stories.
  app.config.idPrefix = `story${appCount++}`;
  app.component("Placeholder", Placeholder);
});

export default definePreview({
  addons: [
    addonDocs(),
    addonVitest(),
    addonVis({
      auto: {
        light() {
          document.documentElement.style.colorScheme = "light";
        },
        dark() {
          document.documentElement.style.colorScheme = "dark";
        },
      },
    }),
  ],
  decorators: [
    () => ({
      components: { App },
      template: `
        <App :toaster="null">
          <div data-vis-subject>
            <story />
          </div>
        </App>
      `,
    }),
    (story, context) => {
      document.documentElement.style.colorScheme = String(context.globals["theme"]);
      return story();
    },
  ],
  globalTypes: {
    theme: {
      description: "Color scheme for components",
      toolbar: {
        title: "Theme",
        icon: "sun",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "light" },
  parameters: {
    docs: { page: DocsTemplate },
    options: {
      storySort: {
        order: ["General", "Layout", "Element", "Form", "Data", "Navigation", "Overlay"],
      },
    },
  },
  tags: ["autodocs", "snapshot", "!dev"],
});
