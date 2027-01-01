import { expect } from "storybook/test";

import preview from "~storybook/preview.ts";

import Progress from "./Progress.vue";
import ProgressColors from "./stories/ProgressColors.vue";
import ProgressDemo from "./stories/ProgressDemo.vue";

const meta = preview.meta({
  title: "Element/Progress",
  component: Progress,
});

export const Demo = meta.story({
  args: { color: "primary" },
  render: (args) => ({
    components: { ProgressDemo },
    setup: () => ({ args }),
    template: `<ProgressDemo v-bind="args" />`,
  }),
});

export const Colors = meta.story({
  render: () => ({
    components: { ProgressColors },
    template: `<ProgressColors />`,
  }),
});

export const Determinate = meta.story({
  args: { value: 40 },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    const bar = canvas.getByRole("progressbar");

    await expect(bar).toHaveAttribute("aria-valuemin", "0");
    await expect(bar).toHaveAttribute("aria-valuemax", "100");
    await expect(bar).toHaveAttribute("aria-valuenow", "40");
  },
});

export const Indeterminate = meta.story({
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    await expect(canvas.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
  },
});
