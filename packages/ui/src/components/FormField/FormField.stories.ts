import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { expect } from "storybook/test";

import FormField from "./FormField.vue";
import FormFieldDemo from "./stories/FormFieldDemo.vue";

const meta = {
  title: "Form/FormField",
  component: FormField,
} satisfies Meta<typeof FormField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Demo: Story = {
  args: {
    label: "Email address",
    description: "",
    hint: "",
    help: "",
  },
  render: (args) => ({
    components: { FormFieldDemo },
    setup: () => ({ args }),
    template: `<FormFieldDemo v-bind="args" />`,
  }),
};

export const Accessibility: Story = {
  args: {
    label: "Label",
    description: "Description",
    hint: "Hint",
    help: "Help",
  },
  render: (args) => ({
    components: { FormFieldDemo },
    setup: () => ({ args }),
    template: `<FormFieldDemo v-bind="args" />`,
  }),
  async play({ canvas }) {
    const input = canvas.getByRole("textbox");
    const inputId = input.getAttribute("id");
    await expect(inputId).not.toBeNull();

    await expect(canvas.getByText("Label")).toHaveAttribute("for", inputId!);

    const describedBy = input.getAttribute("aria-describedby") ?? "";
    for (const text of ["Hint", "Description", "Help"]) {
      await expect(describedBy.split(" ")).toContain(canvas.getByText(text).id);
    }
  },
};
