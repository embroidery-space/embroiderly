import { expect } from "storybook/test";

import preview from "~storybook/preview.ts";

import FormField from "./FormField.vue";
import FormFieldDemo from "./stories/FormFieldDemo.vue";
import FormFieldGroup from "./stories/FormFieldGroup.vue";
import FormFieldValidation from "./stories/FormFieldValidation.vue";

const meta = preview.meta({
  title: "Form/FormField",
  component: FormField,
  render: (args) => ({
    components: { FormFieldDemo },
    setup: () => ({ args }),
    template: `<FormFieldDemo v-bind="args" />`,
  }),
});

export const Demo = meta.story({
  args: {
    label: "Email address",
    description: "We use it to send the pattern export.",
    hint: "Required",
    help: "We will never share your email.",
  },
});

export const Label = meta.story({
  args: { label: "Label" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const input = canvas.getByRole("textbox", { name: "Label" });
    const label = canvas.getByText("Label");

    await expect(label.tagName).toBe("LABEL");
    await expect(label).toHaveAttribute("for", input.id);

    await userEvent.click(label);
    await expect(input).toHaveFocus();
  },
});

export const Description = meta.story({
  args: { label: "Label", description: "Description", hint: "Hint", help: "Help" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    const describedBy = canvas.getByRole("textbox", { name: "Label" }).getAttribute("aria-describedby") ?? "";
    for (const text of ["Hint", "Description", "Help"]) {
      await expect(describedBy.split(" ")).toContain(canvas.getByText(text).id);
    }
  },
});

export const Group = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => ({
    components: { FormFieldGroup },
    template: `<FormFieldGroup />`,
  }),
  async play({ canvas }) {
    await expect(canvas.getByText("Size")).not.toHaveAttribute("for");
    await expect(canvas.getByRole("radiogroup", { name: "Size" })).toBeInTheDocument();
  },
});

export const Validation = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => ({
    components: { FormFieldValidation },
    template: `<FormFieldValidation />`,
  }),
  async play({ canvas, userEvent }) {
    const input = canvas.getByRole("textbox", { name: "Email" });
    await expect(canvas.getByText("We will never share your email.")).toBeInTheDocument();

    await userEvent.click(canvas.getByRole("button", { name: "Submit" }));

    const error = await canvas.findByText("Email is required");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input.getAttribute("aria-describedby")?.split(" ")).toContain(error.id);
    await expect(canvas.queryByText("We will never share your email.")).not.toBeInTheDocument();
  },
});
