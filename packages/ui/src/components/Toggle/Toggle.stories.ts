import { expect, fn } from "storybook/test";

import preview from "~storybook/preview.ts";
import { renderWithLocalModel } from "~storybook/utils/render-with-local-model.ts";

import ToggleStates from "./stories/ToggleStates.vue";
import Toggle from "./Toggle.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/) for a toggle button.

| Key                   | Action                                       |
| --------------------- | -------------------------------------------- |
| \`Enter\` / \`Space\` | Toggles the focused button                   |
| The \`shortcut\` keys | Toggles the button from anywhere in the page |
`;

const meta = preview.meta({
  title: "Form/Toggle",
  component: Toggle,
  render: renderWithLocalModel(Toggle, "Toggle"),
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
    modelValue: false,
    icon: "visibility",

    label: "",
    description: "",

    shortcut: "Ctrl+S",
    tooltip: "Show symbols",

    disabled: false,
  },
});

export const Expanded = meta.story({
  args: {
    icon: "visibility",
    label: "Show symbols",
    description: "Toggle symbol visibility on the canvas",
  },
});

export const States = meta.story({
  tags: ["!autodocs"],
  args: { icon: "visibility" },
  render: () => ({
    components: { ToggleStates },
    template: `<ToggleStates />`,
  }),
});

export const Keyboard = meta.story({
  args: { icon: "visibility", tooltip: "Show", "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const button = canvas.getByRole("button", { name: "Show" });
    await expect(button).toHaveAttribute("aria-pressed", "false");

    await userEvent.tab();
    await expect(button).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(true);

    await userEvent.keyboard(" ");
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(false);
  },
});

export const LabelClick = meta.story({
  args: { icon: "visibility", label: "Show symbols", "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    await userEvent.click(canvas.getByText("Show symbols"));
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(true);
  },
});

export const ShortcutToggled = meta.story({
  args: { icon: "visibility", tooltip: "Show", shortcut: "S", "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ userEvent, args }) {
    await userEvent.keyboard("s");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(true);
  },
});

export const DisabledShortcutIgnored = meta.story({
  args: { icon: "visibility", tooltip: "Show", shortcut: "S", disabled: true, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    await expect(canvas.getByRole("button", { name: "Show" })).toBeDisabled();
    await userEvent.keyboard("s");
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();
  },
});
