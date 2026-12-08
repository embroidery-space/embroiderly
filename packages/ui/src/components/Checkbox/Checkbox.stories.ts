import { expect, fn } from "storybook/test";

import preview from "~storybook/preview.ts";

import Checkbox from "./Checkbox.vue";
import CheckboxDemo from "./stories/CheckboxDemo.vue";
import CheckboxStates from "./stories/CheckboxStates.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA checkbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/) using native \`<input type="checkbox">\`.

| Key       | Action                 |
| --------- | ---------------------- |
| \`Tab\`   | Focuses the checkbox   |
| \`Space\` | Toggles the checkbox   |
`;

const meta = preview.meta({
  title: "Form/Checkbox",
  component: Checkbox,
  parameters: {
    docs: {
      description: {
        component: COMPONENT_DOCS,
      },
    },
  },
});

export const Demo = meta.story({
  args: {
    label: "Checkbox",
    description: "Description",
  },
  render: (args) => ({
    components: { CheckboxDemo },
    setup: () => ({ args }),
    template: `<CheckboxDemo v-bind="args" />`,
  }),
  async play({ canvas }) {
    const control = canvas.getByRole("checkbox", { name: "Checkbox" });
    await expect(control).toHaveAccessibleDescription("Description");
  },
});

export const States = meta.story({
  render: () => ({
    components: { CheckboxStates },
    template: `<CheckboxStates />`,
  }),
});

export const Checked = meta.story({
  args: { label: "Checkbox", "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const control = canvas.getByRole("checkbox", { name: "Checkbox" });
    await expect(control).not.toBeChecked();

    await userEvent.click(control);
    await expect(control).toBeChecked();
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledWith(true);
  },
});

export const Keyboard = meta.story({
  args: { label: "Checkbox", "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const control = canvas.getByRole("checkbox", { name: "Checkbox" });

    await userEvent.tab();
    await expect(control).toHaveFocus();

    await userEvent.keyboard(" ");
    await expect(control).toBeChecked();
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(true);

    await userEvent.keyboard(" ");
    await expect(control).not.toBeChecked();
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(false);

    await userEvent.keyboard("{Enter}");
    await expect(control).not.toBeChecked();
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledTimes(2);
  },
});

export const Disabled = meta.story({
  args: { label: "Checkbox", disabled: true, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const control = canvas.getByRole("checkbox", { name: "Checkbox" });
    await expect(control).toBeDisabled();

    await userEvent.click(control);
    await expect(control).not.toBeChecked();
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();
  },
});
