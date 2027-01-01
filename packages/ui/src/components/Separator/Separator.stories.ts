import { expect } from "storybook/test";

import preview from "~storybook/preview.ts";

import Separator from "./Separator.vue";
import SeparatorDemo from "./stories/SeparatorDemo.vue";

const meta = preview.meta({
  title: "Element/Separator",
  component: Separator,
});

export const Demo = meta.story({
  args: {
    orientation: "horizontal",
    decorative: false,
  },
  render: (args) => ({
    components: { SeparatorDemo },
    setup: () => ({ args }),
    template: `<SeparatorDemo v-bind="args" />`,
  }),
});

export const Horizontal = meta.story({
  args: { orientation: "horizontal" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    await expect(canvas.getByRole("separator")).toHaveAttribute("aria-orientation", "horizontal");
  },
});

export const Vertical = meta.story({
  args: { orientation: "vertical" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    await expect(canvas.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  },
});

export const Decorative = meta.story({
  args: { decorative: true },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    await expect(canvas.queryByRole("separator")).toBeNull();
  },
});
