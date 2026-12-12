import { expect, fn } from "storybook/test";

import preview from "~storybook/preview.ts";

import Input from "./Input.vue";
import InputDemo from "./stories/InputDemo.vue";
import InputFieldGroup from "./stories/InputFieldGroup.vue";
import InputStates from "./stories/InputStates.vue";

const COMPONENT_DOCS = `
Uses a native \`<input type="text">\`, which exposes the \`textbox\` role and the browser's text editing keys.

| Key       | Action            |
| --------- | ----------------- |
| \`Tab\`   | Focuses the input |
`;

const meta = preview.meta({
  title: "Form/Input",
  component: Input,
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
    defaultValue: "Lorem ipsum",
    disabled: false,
  },
  render: (args) => ({
    components: { InputDemo },
    setup: () => ({ args }),
    template: `<InputDemo v-bind="args" />`,
  }),
});

export const States = meta.story({
  render: () => ({
    components: { InputStates },
    template: `<InputStates />`,
  }),
});

export const FieldGroup = meta.story({
  render: () => ({
    components: { InputFieldGroup },
    template: `<InputFieldGroup />`,
  }),
});

export const Filled = meta.story({
  args: { "onUpdate:modelValue": fn() },
  tags: ["!autodocs"],
  async play({ canvas, userEvent, args }) {
    await userEvent.type(canvas.getByRole("textbox"), "qwerty");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("qwerty");
  },
});

export const DefaultValue = meta.story({
  args: { defaultValue: "Lorem ipsum" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    await expect(canvas.getByRole("textbox")).toHaveValue("Lorem ipsum");
  },
});

export const Disabled = meta.story({
  args: { disabled: true, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const control = canvas.getByRole("textbox");
    await expect(control).toBeDisabled();

    await userEvent.type(control, "Hello");
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();
  },
});
