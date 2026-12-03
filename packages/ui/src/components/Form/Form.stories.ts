import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { expect, fn } from "storybook/test";
import { markRaw } from "vue";
import z from "zod";

import FormDemo from "./stories/FormDemo.vue";

// Storybook makes args reactive, but Zod schemas can't be wrapped in a proxy.
const schema = markRaw(
  z.object({
    email: z.email("Email must be valid"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long")
      .regex(/[A-Z]/u, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/u, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/u, "Password must contain at least one number")
      .regex(/[^A-Za-z0-9]/u, "Password must contain at least one special character"),
  }),
);

const meta = {
  title: "Form/Form",
  component: FormDemo,
} satisfies Meta<typeof FormDemo>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Demo: Story = {
  args: { schema },
  render: (args) => ({
    components: { FormDemo },
    setup: () => ({ args }),
    template: `<FormDemo v-bind="args" />`,
  }),
};

export const Validation: Story = {
  args: { schema, onSubmit: fn() },
  render: (args) => ({
    components: { FormDemo },
    setup: () => ({ args }),
    template: `<FormDemo v-bind="args" />`,
  }),
  async play({ canvas, userEvent, args }) {
    await userEvent.click(canvas.getByRole("button", { name: "Submit" }));

    await expect(await canvas.findByText("Email must be valid")).toBeVisible();
    await expect(canvas.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    await expect(args["onSubmit"]).not.toHaveBeenCalled();
  },
};

export const ValidatesOnlyBlurredField: Story = {
  args: { schema },
  render: (args) => ({
    components: { FormDemo },
    setup: () => ({ args }),
    template: `<FormDemo v-bind="args" />`,
  }),
  async play({ canvas, userEvent }) {
    await userEvent.type(canvas.getByLabelText("Email"), "invalid");
    await userEvent.tab();

    await expect(await canvas.findByText("Email must be valid")).toBeVisible();
    await expect(canvas.queryByText(/Password must/u)).toBeNull();
  },
};
