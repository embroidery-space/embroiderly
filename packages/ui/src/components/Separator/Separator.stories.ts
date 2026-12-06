import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { expect } from "storybook/test";

import Separator from "./Separator.vue";
import SeparatorDemo from "./stories/SeparatorDemo.vue";
import SeparatorSizes from "./stories/SeparatorSizes.vue";

const meta = {
  title: "Element/Separator",
  component: Separator,
} satisfies Meta<typeof Separator>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Demo: Story = {
  args: {
    orientation: "vertical",
    size: "xs",
  },
  render: (args) => ({
    components: { SeparatorDemo },
    setup: () => ({ args }),
    template: `<SeparatorDemo v-bind="args" />`,
  }),
};

export const Sizes: Story = {
  render: () => ({
    components: { SeparatorSizes },
    template: `<SeparatorSizes />`,
  }),
};

export const Horizontal: Story = {
  args: { orientation: "horizontal" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    const separator = canvas.getByRole("separator");
    await expect(separator.tagName).toBe("HR");
    await expect(separator).toHaveAttribute("aria-orientation", "horizontal");
  },
};

export const Vertical: Story = {
  args: { orientation: "vertical" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    await expect(canvas.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  },
};

export const Decorative: Story = {
  args: { decorative: true },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    await expect(canvas.queryByRole("separator")).toBeNull();
  },
};
