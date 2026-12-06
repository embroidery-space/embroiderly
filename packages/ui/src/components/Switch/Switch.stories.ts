import { expect, fn } from "storybook/test";

import preview from "~storybook/preview.ts";

import SwitchDemo from "./stories/SwitchDemo.vue";
import SwitchStates from "./stories/SwitchStates.vue";
import Switch from "./Switch.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA switch pattern](https://www.w3.org/WAI/ARIA/apg/patterns/switch/) using native \`<input type="checkbox" role="switch">\`.

| Key       | Action             |
| --------- | ------------------ |
| \`Tab\`   | Focuses the switch |
| \`Space\` | Toggles the switch |
`;

const meta = preview.meta({
  title: "Form/Switch",
  component: Switch,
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
    label: "Switch",
    description: "Description",
    disabled: false,
  },
  render: (args) => ({
    components: { SwitchDemo },
    setup: () => ({ args }),
    template: `<SwitchDemo v-bind="args" />`,
  }),
  async play({ canvas }) {
    const control = canvas.getByRole("switch", { name: "Switch" });
    await expect(control).toHaveAccessibleDescription("Description");
  },
});

export const States = meta.story({
  render: () => ({
    components: { SwitchStates },
    template: `<SwitchStates />`,
  }),
});

export const Checked = meta.story({
  args: { label: "Switch", "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const control = canvas.getByRole("switch", { name: "Switch" });
    await expect(control).not.toBeChecked();

    await userEvent.click(control);
    await expect(control).toBeChecked();
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledWith(true);
  },
});

export const Keyboard = meta.story({
  args: { label: "Switch", "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const control = canvas.getByRole("switch", { name: "Switch" });

    await userEvent.tab();
    await expect(control).toHaveFocus();

    await userEvent.keyboard(" ");
    await expect(control).toBeChecked();
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(true);

    await userEvent.keyboard(" ");
    await expect(control).not.toBeChecked();
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(false);
  },
});

export const Disabled = meta.story({
  args: { label: "Switch", disabled: true, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const control = canvas.getByRole("switch", { name: "Switch" });
    await expect(control).toBeDisabled();

    await userEvent.click(control);
    await expect(control).not.toBeChecked();
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();
  },
});
