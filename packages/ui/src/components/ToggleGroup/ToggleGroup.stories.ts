import { expect, fn } from "storybook/test";

import preview from "~storybook/preview.ts";
import { renderWithLocalModel } from "~storybook/utils/render-with-local-model.ts";

import ToggleGroupStates from "./stories/ToggleGroupStates.vue";
import ToggleGroup from "./ToggleGroup.vue";
import type { ToggleGroupItem } from "./ToggleGroup.vue";

const COMPONENT_DOCS = `
A group of [toggle buttons](https://www.w3.org/WAI/ARIA/apg/patterns/button/) with at most one pressed button.

| Key                            | Action                                                                   |
| ------------------------------ | ------------------------------------------------------------------------ |
| \`Tab\`                        | Focuses the pressed button or the first one, then leaves the group       |
| \`ArrowLeft\` / \`ArrowRight\` | Focuses the previous or next button of a horizontal group, and loops     |
| \`ArrowUp\` / \`ArrowDown\`    | Focuses the previous or next button of a vertical group, and loops       |
| \`Home\` / \`End\`             | Focuses the first or last button                                         |
| \`Enter\` / \`Space\`          | Presses the focused button. Releases it if the group is \`deselectable\` |
| An item's \`shortcut\` keys    | Presses the item from anywhere in the page                               |
`;

const compactItems: ToggleGroupItem[] = [
  { icon: "stitch-square", tooltip: "Solid", value: "solid" },
  { icon: "stitch-full", tooltip: "Stitches", value: "stitches" },
  { icon: "stitch-mix", tooltip: "Mixed", value: "mixed" },
];

const expandedItems: ToggleGroupItem[] = [
  { icon: "stitch-square", label: "Solid", description: "View as solid squares", value: "solid" },
  { icon: "stitch-full", label: "Stitches", description: "View as individual stitches", value: "stitches" },
  { icon: "stitch-mix", label: "Mixed", description: "Mixed display mode", value: "mixed" },
];

const itemsWithShortcuts: ToggleGroupItem[] = [
  { icon: "stitch-square", tooltip: "Solid", value: "solid", shortcut: "S" },
  { icon: "stitch-full", tooltip: "Stitches", value: "stitches", shortcut: "T" },
  { icon: "stitch-mix", tooltip: "Mixed", value: "mixed", shortcut: "M" },
];

const meta = preview.meta({
  title: "Form/ToggleGroup",
  component: ToggleGroup,
  render: renderWithLocalModel(ToggleGroup, "ToggleGroup"),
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
    modelValue: "solid",
    items: compactItems,
    orientation: "horizontal",
    deselectable: true,
    disabled: false,
  },
});

export const Expanded = meta.story({
  args: { modelValue: "solid", items: expandedItems, orientation: "vertical" },
});

export const States = meta.story({
  tags: ["!autodocs"],
  args: { items: compactItems },
  render: () => ({
    components: { ToggleGroupStates },
    setup: () => ({ compactItems }),
    template: `<ToggleGroupStates :items="compactItems" />`,
  }),
});

export const Keyboard = meta.story({
  args: { items: compactItems, modelValue: "stitches", "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    await expect(canvas.getByRole("group")).toBeVisible();
    const [solid, stitches, mixed] = canvas.getAllByRole("button");

    await userEvent.tab();
    await expect(stitches).toHaveFocus();
    await expect(stitches).toHaveAttribute("aria-pressed", "true");

    await userEvent.keyboard("{ArrowRight}");
    await expect(mixed).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(mixed).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(solid).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(mixed).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(solid).toHaveFocus();
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();

    await userEvent.keyboard(" ");
    await expect(solid).toHaveAttribute("aria-pressed", "true");
    await expect(stitches).toHaveAttribute("aria-pressed", "false");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("solid");

    await userEvent.keyboard("{Enter}");
    await expect(solid).toHaveAttribute("aria-pressed", "false");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(undefined);
  },
});

export const NotDeselectable = meta.story({
  args: { items: compactItems, modelValue: "solid", deselectable: false, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const solid = canvas.getByRole("button", { name: "Solid" });
    await userEvent.click(solid);
    await expect(solid).toHaveAttribute("aria-pressed", "true");
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();
  },
});

export const ShortcutSelected = meta.story({
  args: { items: itemsWithShortcuts, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ userEvent, args }) {
    await userEvent.keyboard("m");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("mixed");
  },
});
