import { useArgs } from "storybook/preview-api";
import { expect, fireEvent, fn, waitFor } from "storybook/test";

import preview from "~storybook/preview.ts";
import { renderWithLocalModel } from "~storybook/utils/render-with-local-model.ts";

import InputColor from "./InputColor.vue";
import InputColorDemo from "./stories/InputColorDemo.vue";
import InputColorOpen from "./stories/InputColorOpen.vue";
import InputColorStates from "./stories/InputColorStates.vue";

const COMPONENT_DOCS = `
A text input for a HEX color, with a button that opens a color picker in a popover.
The popover follows the [WAI-ARIA disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/).
See \`ColorPicker\` for the keys inside it.

| Key                 | Action                                                     |
| ------------------- | ---------------------------------------------------------- |
| \`Tab\`             | Moves focus from the button to the input                   |
| \`Enter\`/\`Space\` | On the button, opens or closes the color picker            |
| \`Enter\`           | In the input, commits the color                            |
| \`Esc\`             | Closes the color picker and moves focus back to the button |
`;

const meta = preview.meta({
  title: "Form/InputColor",
  component: InputColor,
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
    modelValue: "FF0000",
    variant: "subtle",
    disabled: false,
  },
  render: (args) => {
    const [, updateArgs] = useArgs();
    return {
      components: { InputColorDemo },
      setup: () => ({ args, updateArgs }),
      template: `<InputColorDemo v-bind="args" @update:model-value="(value) => updateArgs({ modelValue: value })" />`,
    };
  },
});

export const Open = meta.story({
  tags: ["!autodocs"],
  args: { modelValue: "FF0000" },
  render: (args) => ({
    components: { InputColorOpen },
    setup: () => ({ args }),
    template: `<InputColorOpen v-bind="args" />`,
  }),
  async play({ canvas, userEvent }) {
    await userEvent.click(canvas.getByRole("button", { name: "Choose color" }));
    await expect(canvas.getByRole("dialog", { name: "Choose color" })).toBeVisible();
  },
});

export const States = meta.story({
  render: () => ({
    components: { InputColorStates },
    template: `<InputColorStates />`,
  }),
});

export const Typing = meta.story({
  args: { modelValue: "FF0000", "onUpdate:modelValue": fn(), onChange: fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputColor, "InputColor"),
  async play({ canvas, userEvent, args }) {
    const input = canvas.getByRole("textbox");

    // An incomplete color stays in the input and doesn't reach the model.
    await userEvent.clear(input);
    await userEvent.type(input, "#00f");
    await expect(input).toHaveValue("#00f");
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();

    await userEvent.type(input, "f00");
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledTimes(1);
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledWith("00FF00");
    await expect(args.onChange).not.toHaveBeenCalled();

    await userEvent.tab();
    await expect(input).toHaveValue("#00FF00");
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(args.onChange).toHaveBeenCalledWith("00FF00");

    // The hash is optional.
    await userEvent.clear(input);
    await userEvent.type(input, "0000ff");
    await userEvent.tab();
    await expect(input).toHaveValue("#0000FF");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("0000FF");
    await expect(args.onChange).toHaveBeenLastCalledWith("0000FF");
  },
});

export const Committing = meta.story({
  args: { modelValue: "FF0000", "onUpdate:modelValue": fn(), onChange: fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputColor, "InputColor"),
  async play({ canvas, userEvent, args }) {
    const input = canvas.getByRole("textbox");

    await userEvent.clear(input);
    await userEvent.type(input, "#12");
    await userEvent.tab();
    await expect(input).toHaveValue("#FF0000");
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();
    await expect(args.onChange).not.toHaveBeenCalled();

    await userEvent.clear(input);
    await userEvent.type(input, "#0f0");
    await userEvent.tab();
    await expect(input).toHaveValue("#00FF00");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("00FF00");
    await expect(args.onChange).toHaveBeenLastCalledWith("00FF00");
  },
});

export const Picker = meta.story({
  args: { modelValue: "FF0000", "onUpdate:modelValue": fn(), onChange: fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputColor, "InputColor"),
  async play({ canvas, userEvent, args }) {
    const swatch = canvas.getByRole("button", { name: "Choose color" });

    await userEvent.tab();
    await expect(swatch).toHaveFocus();
    await userEvent.keyboard("{Enter}");

    await expect(canvas.getByRole("dialog", { name: "Choose color" })).toBeVisible();
    await waitFor(() => expect(canvas.getByRole("slider", { name: "Saturation" })).toHaveFocus());

    const hue = canvas.getByRole("slider", { name: "Hue" });
    await fireEvent.input(hue, { target: { value: "120" } });
    await fireEvent.change(hue);
    await expect(canvas.getByRole("textbox")).toHaveValue("#00FF00");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("00FF00");
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(args.onChange).toHaveBeenCalledWith("00FF00");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(swatch).toHaveFocus());
    await expect(swatch).toHaveAttribute("aria-expanded", "false");
  },
});

export const Disabled = meta.story({
  args: { modelValue: "FF0000", disabled: true },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    await expect(canvas.getByRole("button", { name: "Choose color" })).toBeDisabled();
    await expect(canvas.getByRole("textbox")).toBeDisabled();
  },
});
