import { expect, fn, waitFor } from "storybook/test";

import preview from "~storybook/preview.ts";
import { renderWithLocalModel } from "~storybook/utils/render-with-local-model.ts";

import SplitToggle from "./SplitToggle.vue";
import type { SplitToggleItem } from "./SplitToggle.vue";
import SplitToggleOpen from "./stories/SplitToggleOpen.vue";
import SplitToggleStates from "./stories/SplitToggleStates.vue";

const COMPONENT_DOCS = `
A [toggle button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) with a [menu button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) that picks its variant.
A long press or a right click on the toggle also opens the menu.

| Key                               | Action                                               |
| --------------------------------- | ---------------------------------------------------- |
| \`Tab\`                           | Focuses the toggle. The menu button isn't a tab stop |
| \`Enter\` / \`Space\`             | Selects the current variant                          |
| The arrow that points to the menu | Opens the menu                                       |
| \`Escape\`                        | Closes the menu and focuses the toggle               |
| An item's \`shortcut\` keys       | Selects the variant from anywhere in the page        |
`;

const singleItem: SplitToggleItem[] = [{ label: "Pencil", icon: "edit", value: "pencil" }];
const multipleItems: SplitToggleItem[] = [
  { label: "Full Stitch", icon: "stitch-full", value: "full", shortcut: "F" },
  { label: "Half Stitch", icon: "stitch-half", value: "half", shortcut: "H" },
  { label: "Back Stitch", icon: "stitch-back", value: "back", shortcut: "B" },
];

const meta = preview.meta({
  title: "Form/SplitToggle",
  component: SplitToggle,
  render: renderWithLocalModel(SplitToggle, "SplitToggle"),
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
    modelValue: "pencil",
    items: multipleItems,
    disabled: false,
  },
});

export const SingleItem = meta.story({
  tags: ["!autodocs"],
  args: { modelValue: "pencil", items: singleItem },
});

export const States = meta.story({
  tags: ["!autodocs"],
  args: { items: multipleItems },
  render: () => ({
    components: { SplitToggleStates },
    setup: () => ({ multipleItems }),
    template: `<SplitToggleStates :items="multipleItems" />`,
  }),
});

export const Open = meta.story({
  tags: ["!autodocs"],
  args: { modelValue: "full", items: multipleItems },
  render: (args) => ({
    components: { SplitToggleOpen },
    setup: () => ({ args, multipleItems }),
    template: `<SplitToggleOpen v-bind="args" :items="multipleItems" />`,
  }),
  async play({ canvas, userEvent }) {
    await userEvent.click(canvas.getByRole("button", { name: "Full Stitch options" }));
    await expect(canvas.getByRole("menu")).toBeVisible();
  },
});

export const Keyboard = meta.story({
  args: { items: multipleItems, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const toggle = canvas.getByRole("button", { name: "Full Stitch" });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");

    await userEvent.tab();
    await expect(toggle).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(canvas.getByRole("menu")).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("menuitemradio", { name: /Full Stitch/u })).toHaveFocus();
    await expect(canvas.getByRole("menuitemradio", { name: /Full Stitch/u })).toHaveAttribute("aria-checked", "true");

    await userEvent.keyboard("{Escape}");
    await expect(toggle).toHaveFocus();
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();

    await userEvent.keyboard("{Enter}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("full");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");

    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(canvas.getByRole("menu")).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("half");
    await expect(toggle).toHaveFocus();
    await expect(toggle).toHaveAccessibleName("Half Stitch");
  },
});

export const RightSideKeyboard = meta.story({
  args: { items: multipleItems, dropdownOptions: { side: "right", align: "start" } },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const toggle = canvas.getByRole("button", { name: "Full Stitch" });
    const menuButton = canvas.getByRole("button", { name: "Full Stitch options" });

    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");

    await userEvent.keyboard("{ArrowRight}");
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(canvas.getByRole("menu")).toHaveFocus());

    await userEvent.keyboard("{Escape}");
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toHaveFocus();
  },
});

export const PointerSelection = meta.story({
  args: { items: multipleItems, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const toggle = canvas.getByRole("button", { name: "Full Stitch" });
    const menuButton = canvas.getByRole("button", { name: "Full Stitch options" });

    await userEvent.click(toggle);
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("full");

    await userEvent.click(menuButton);
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(canvas.getByRole("menuitemradio", { name: /Back Stitch/u }));
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("back");
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
  },
});

export const LongPress = meta.story({
  args: { items: multipleItems, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const toggle = canvas.getByRole("button", { name: "Full Stitch" });
    const menuButton = canvas.getByRole("button", { name: "Full Stitch options" });

    await userEvent.pointer({ keys: "[MouseLeft>]", target: toggle });
    await waitFor(() => expect(menuButton).toHaveAttribute("aria-expanded", "true"), { timeout: 2000 });
    await userEvent.pointer({ keys: "[/MouseLeft]", target: toggle });
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();
  },
});

export const RightClick = meta.story({
  args: { items: multipleItems, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const toggle = canvas.getByRole("button", { name: "Full Stitch" });

    await userEvent.pointer({ keys: "[MouseRight]", target: toggle });
    await expect(canvas.getByRole("button", { name: "Full Stitch options" })).toHaveAttribute("aria-expanded", "true");
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();
  },
});

export const ShortcutSelected = meta.story({
  args: { items: multipleItems, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ userEvent, args }) {
    await userEvent.keyboard("b");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("back");
  },
});

export const Disabled = meta.story({
  args: { items: multipleItems, disabled: true, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    await expect(canvas.getByRole("button", { name: "Full Stitch" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Full Stitch options" })).toBeDisabled();
    await userEvent.keyboard("b");
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();
  },
});
