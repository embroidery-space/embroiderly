import { expect } from "storybook/test";

import preview from "~storybook/preview.ts";

import FormFieldSet from "./FormFieldSet.vue";
import FormFieldSetDemo from "./stories/FormFieldSetDemo.vue";

const meta = preview.meta({
  title: "Form/FormFieldSet",
  component: FormFieldSet,
});

export const Demo = meta.story({
  args: { legend: "Legend" },
  render: (args) => ({
    components: { FormFieldSetDemo },
    setup: () => ({ args }),
    template: `<FormFieldSetDemo v-bind="args" />`,
  }),
  async play({ canvas }) {
    await expect(canvas.getByRole("group", { name: "Legend" })).toBeVisible();
  },
});
