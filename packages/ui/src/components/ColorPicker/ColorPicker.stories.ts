import { useArgs } from "storybook/preview-api";
import { expect, fireEvent, fn } from "storybook/test";

import preview from "~storybook/preview.ts";
import { renderWithLocalModel } from "~storybook/utils/render-with-local-model.ts";

import ColorPicker from "./ColorPicker.vue";
import ColorPickerDemo from "./stories/ColorPickerDemo.vue";
import ColorPickerStates from "./stories/ColorPickerStates.vue";

const COMPONENT_DOCS = `
An area for saturation and brightness next to a hue slider.
Each of the three channels follows the [WAI-ARIA slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) using native \`<input type="range">\`.

| Key                          | In the area                                   | On the hue slider                   |
| ---------------------------- | --------------------------------------------- | ----------------------------------- |
| \`Tab\`                      | Moves focus: saturation, brightness, then hue | Moves focus out of the color picker |
| \`ArrowLeft\`/\`ArrowRight\` | Changes the saturation                        | Changes the hue by one degree       |
| \`ArrowUp\`/\`ArrowDown\`    | Changes the brightness                        | Changes the hue by one degree       |
| \`PageUp\`/\`PageDown\`      | Nothing                                       | Changes the hue by a larger step    |
| \`Home\`/\`End\`             | Nothing                                       | Sets the minimum or maximum hue     |
`;

const meta = preview.meta({
  title: "Form/ColorPicker",
  component: ColorPicker,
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
    modelValue: "#FF0000",
    disabled: false,
  },
  render: (args) => {
    const [, updateArgs] = useArgs();
    return {
      components: { ColorPickerDemo },
      setup: () => ({ args, updateArgs }),
      template: `<ColorPickerDemo v-bind="args" @update:model-value="(value) => updateArgs({ modelValue: value })" />`,
    };
  },
});

export const States = meta.story({
  render: () => ({
    components: { ColorPickerStates },
    template: `<ColorPickerStates />`,
  }),
});

export const Pointer = meta.story({
  args: { modelValue: "#FF0000", "onUpdate:modelValue": fn(), onChange: fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(ColorPicker, "ColorPicker"),
  async play({ canvas, userEvent, args }) {
    const area = canvas.getByRole("group", { name: "Saturation and brightness" });
    const rect = area.getBoundingClientRect();
    const at = (x: number, y: number) => ({ clientX: rect.left + rect.width * x, clientY: rect.top + rect.height * y });

    // Only the primary button starts a drag.
    await userEvent.pointer({ keys: "[MouseRight]", target: area, coords: at(0.5, 0.5) });
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();

    // The position of the release counts, and the whole drag is one change.
    await userEvent.pointer([
      { keys: "[MouseLeft>]", target: area, coords: at(0.5, 0.5) },
      { target: area, coords: at(0.75, 0.25) },
      { keys: "[/MouseLeft]", target: area, coords: at(1, 0) },
    ]);
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("#FF0000");
    await expect(args.onChange).not.toHaveBeenCalled();

    await userEvent.pointer([
      { keys: "[MouseLeft>]", target: area, coords: at(0.5, 0.5) },
      { keys: "[/MouseLeft]", target: area, coords: at(0, 0) },
    ]);
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("#FFFFFF");
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(args.onChange).toHaveBeenCalledWith("#FFFFFF");
  },
});

export const Keyboard = meta.story({
  args: { modelValue: "#FF0000", "onUpdate:modelValue": fn(), onChange: fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(ColorPicker, "ColorPicker"),
  async play({ canvas, userEvent, args }) {
    const saturation = canvas.getByRole("slider", { name: "Saturation" });
    const brightness = canvas.getByRole("slider", { name: "Brightness" });
    const hue = canvas.getByRole("slider", { name: "Hue" });

    await userEvent.tab();
    await expect(saturation).toHaveFocus();

    // In the area, the arrows work in both directions, and the focus follows the changed channel.
    await userEvent.keyboard("{ArrowDown}");
    await expect(brightness).toHaveFocus();
    await expect(brightness).toHaveValue("99");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(saturation).toHaveFocus();
    await expect(saturation).toHaveValue("99");

    await userEvent.keyboard("{ArrowUp}");
    await expect(brightness).toHaveValue("100");
    await userEvent.keyboard("{ArrowRight}");
    await expect(saturation).toHaveValue("100");

    // A blocked key has its default prevented, so the browser doesn't move one axis of the area.
    for (const key of ["PageUp", "PageDown", "Home", "End"]) {
      await expect(await fireEvent.keyDown(saturation, { key })).toBe(false);
    }
    await expect(args.onChange).toHaveBeenCalledTimes(4);
    await expect(args.onChange).toHaveBeenLastCalledWith("#FF0000");

    await userEvent.tab();
    await userEvent.tab();
    await expect(hue).toHaveFocus();

    await userEvent.keyboard("{ArrowUp}");
    await expect(hue).toHaveValue("1");
    await expect(hue).toHaveAttribute("aria-valuetext", "1°");
    await userEvent.keyboard("{ArrowRight}");
    await expect(hue).toHaveValue("2");
    await userEvent.keyboard("{ArrowDown}{ArrowLeft}");
    await expect(hue).toHaveValue("0");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("#FF0000");

    // The browser handles these keys on the hue slider.
    for (const key of ["PageUp", "PageDown", "Home", "End"]) {
      await expect(await fireEvent.keyDown(hue, { key })).toBe(true);
    }
  },
});

export const HueKeptWithoutColor = meta.story({
  args: { modelValue: "#FF0000", "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(ColorPicker, "ColorPicker"),
  async play({ canvas, args }) {
    const hue = canvas.getByRole("slider", { name: "Hue" });
    const brightness = canvas.getByRole("slider", { name: "Brightness" });

    await fireEvent.input(hue, { target: { value: "200" } });

    // Black has no hue in HEX, but the picker keeps it.
    await fireEvent.input(brightness, { target: { value: "0" } });
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("#000000");
    await expect(hue).toHaveValue("200");
    await expect(canvas.getByRole("slider", { name: "Saturation" })).toHaveValue("100");

    await fireEvent.input(brightness, { target: { value: "100" } });
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("#00AAFF");
  },
});

export const Disabled = meta.story({
  args: { modelValue: "#FF0000", disabled: true, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(ColorPicker, "ColorPicker"),
  async play({ canvas, userEvent, args }) {
    for (const name of ["Saturation", "Brightness", "Hue"]) {
      await expect(canvas.getByRole("slider", { name })).toBeDisabled();
    }

    await userEvent.click(canvas.getByRole("group", { name: "Saturation and brightness" }));
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();
  },
});
