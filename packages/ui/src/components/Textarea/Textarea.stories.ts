import { expect, fn } from "storybook/test";

import preview from "~storybook/preview.ts";

import TextareaDemo from "./stories/TextareaDemo.vue";
import TextareaStates from "./stories/TextareaStates.vue";
import Textarea from "./Textarea.vue";

const meta = preview.meta({
  title: "Form/Textarea",
  component: Textarea,
});

export const Demo = meta.story({
  render: (args) => ({
    components: { TextareaDemo },
    setup: () => ({ args }),
    template: `<TextareaDemo v-bind="args" />`,
  }),
});

export const States = meta.story({
  render: () => ({
    components: { TextareaStates },
    template: `<TextareaStates />`,
  }),
});

export const Filled = meta.story({
  args: { "onUpdate:modelValue": fn() },
  tags: ["!autodocs"],
  async play({ canvas, userEvent, args }) {
    await userEvent.type(canvas.getByRole("textbox"), "Hello, World!");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("Hello, World!");
  },
});

export const Autoresize = meta.story({
  args: { autoresize: true, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const control = canvas.getByRole("textbox");
    await expect(control).toHaveStyle({ resize: "none" });

    const emptyHeight = control.getBoundingClientRect().height;

    await userEvent.type(control, "1{Enter}2{Enter}3{Enter}4");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("1\n2\n3\n4");
    const filledHeight = control.getBoundingClientRect().height;
    await expect(filledHeight).toBeGreaterThan(emptyHeight);

    await userEvent.clear(control);
    await expect(control.getBoundingClientRect().height).toBe(emptyHeight);
  },
});

export const Fixed = meta.story({
  args: { autoresize: false },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const control = canvas.getByRole("textbox");
    const emptyHeight = control.getBoundingClientRect().height;

    await userEvent.type(control, "1{Enter}2{Enter}3{Enter}4");
    await expect(control.getBoundingClientRect().height).toBe(emptyHeight);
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
