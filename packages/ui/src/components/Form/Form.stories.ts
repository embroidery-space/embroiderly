import { expect, fn, waitFor } from "storybook/test";
import { markRaw } from "vue";
import type { Component } from "vue";
import z from "zod";

import preview from "~storybook/preview.ts";

import Form from "./Form.vue";
import FormDemo from "./stories/FormDemo.vue";

const COMPONENT_DOCS = `
| Key       | Action                                |
| --------- | ------------------------------------- |
| \`Enter\` | In a text field, submits the form     |
| \`Tab\`   | Moves to the next control of the form |

After a submit with errors, focus moves to the first invalid field.
`;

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

const meta = preview.meta({
  title: "Form/Form",
  // `FormDemo` provides the required `state`, so the stories must not require it in `args`.
  component: Form as unknown as Component,
  parameters: {
    docs: {
      description: {
        component: COMPONENT_DOCS,
      },
    },
  },
  render: (args) => ({
    components: { FormDemo },
    setup: () => ({ args }),
    template: `<FormDemo v-bind="args" />`,
  }),
});

export const Demo = meta.story({
  args: { schema },
});

export const Errors = meta.story({
  args: { schema },
  tags: ["!autodocs"],
  async play({ canvas, userEvent }) {
    await userEvent.click(canvas.getByRole("button", { name: "Submit" }));
    await expect(await canvas.findByText("Email must be valid")).toBeVisible();
  },
});

export const InvalidSubmit = meta.story({
  args: { schema, onSubmit: fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    await userEvent.click(canvas.getByRole("button", { name: "Submit" }));

    const email = canvas.getByRole("textbox", { name: "Email" });
    await waitFor(() => expect(email).toHaveFocus());
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(email).toHaveAccessibleDescription("Email must be valid");
    await expect(canvas.getByRole("textbox", { name: "Password" })).toHaveAttribute("aria-invalid", "true");
    await expect(args.onSubmit).not.toHaveBeenCalled();
  },
});

export const ValidSubmit = meta.story({
  args: { schema, onSubmit: fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    await userEvent.type(canvas.getByRole("textbox", { name: "Email" }), "user@example.com");
    await userEvent.type(canvas.getByRole("textbox", { name: "Password" }), "Passw0rd!{Enter}");

    await waitFor(() =>
      expect(args.onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ data: { email: "user@example.com", password: "Passw0rd!" } }),
      ),
    );
  },
});

export const ValidatesOnlyBlurredField = meta.story({
  args: { schema },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    await userEvent.type(canvas.getByRole("textbox", { name: "Email" }), "invalid");
    await userEvent.tab();

    await expect(await canvas.findByText("Email must be valid")).toBeVisible();
    await expect(canvas.queryByText(/Password must/u)).toBeNull();
  },
});
