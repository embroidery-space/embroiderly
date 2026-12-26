import { expect, fn } from "storybook/test";

import preview from "~storybook/preview.ts";
import { renderWithLocalModel } from "~storybook/utils/render-with-local-model.ts";

import TreeStates from "./stories/TreeStates.vue";
import TreeWithInput from "./stories/TreeWithInput.vue";
import Tree from "./Tree.vue";
import type { TreeItem } from "./Tree.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA tree view pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/).

| Key                       | Action                                                                           |
| ------------------------- | -------------------------------------------------------------------------------- |
| \`Tab\`                   | Focuses the selected item, or the first one                                      |
| \`ArrowDown\`/\`ArrowUp\` | Focuses the next or previous visible item                                        |
| \`ArrowRight\`            | Expands a collapsed item. On an expanded item, focuses its first child           |
| \`ArrowLeft\`             | Collapses an expanded item. On any other item, focuses its parent                |
| \`Home\`/\`PageUp\`       | Focuses the first item                                                           |
| \`End\`/\`PageDown\`      | Focuses the last visible item                                                    |
| \`Enter\`/\`Space\`       | Selects the item                                                                 |
| Printable characters      | Focuses the next visible item whose text starts with the typed characters        |
`;

const items: TreeItem[] = [
  {
    label: "My Layers",
    value: "my-layer",
    children: [
      { label: "Full Stitches", value: "full" },
      { label: "Petite Stitches", value: "petite" },
      { label: "Half Stitches", value: "half" },
      { label: "Quarter Stitches", value: "quarter" },
      { label: "Special Stitches", value: "special" },
      { label: "Back Stitches", value: "back" },
      { label: "Straight Stitches", value: "straight" },
      { label: "French Knots", value: "french-knot" },
      { label: "Bead", value: "bead" },
    ],
    defaultExpanded: true,
  },
  { label: "Reference Image", value: "reference-image" },
];

const nestedItems: TreeItem[] = [
  {
    label: "src",
    value: "src",
    defaultExpanded: true,
    children: [
      {
        label: "components",
        value: "components",
        defaultExpanded: true,
        children: [
          {
            label: "Button",
            value: "button",
            children: [
              { label: "Button.vue", value: "button-vue" },
              { label: "Button.spec.ts", value: "button-spec" },
            ],
          },
          {
            label: "Tree",
            value: "tree",
            defaultExpanded: true,
            children: [
              { label: "Tree.vue", value: "tree-vue" },
              { label: "Tree.spec.ts", value: "tree-spec" },
              { label: "Tree.story.vue", value: "tree-story" },
            ],
          },
        ],
      },
      { label: "main.ts", value: "main-ts" },
    ],
  },
  { label: "package.json", value: "package-json" },
];

const meta = preview.meta({
  title: "Data/Tree",
  component: Tree,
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
    items,
    modelValue: undefined,
    disabled: false,
    scroll: false,
  },
});

export const Nested = meta.story({
  args: { items: nestedItems },
});

export const States = meta.story({
  render: () => ({
    components: { TreeStates },
    setup: () => ({ items }),
    template: `<TreeStates :items="items" />`,
  }),
});

export const Structure = meta.story({
  args: { items: nestedItems },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    const components = canvas.getByRole("treeitem", { name: "components" });
    await expect(components).toHaveAttribute("aria-level", "2");
    await expect(components).toHaveAttribute("aria-posinset", "1");
    await expect(components).toHaveAttribute("aria-setsize", "2");
    await expect(components).toHaveAttribute("aria-expanded", "true");
    await expect(components).toHaveAttribute("aria-selected", "false");
    await expect(components).toContainElement(canvas.getByRole("treeitem", { name: "Tree" }));

    await expect(canvas.getByRole("treeitem", { name: "Button" })).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("treeitem", { name: "Button.vue" })).toBeNull();

    const main = canvas.getByRole("treeitem", { name: "main.ts" });
    await expect(main).toHaveAttribute("aria-posinset", "2");
    await expect(main).not.toHaveAttribute("aria-expanded");
  },
});

export const EmptyNested = meta.story({
  args: { items: [{ label: "Item 1" }, { label: "Item 2", nested: true }] },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    await expect(canvas.getByRole("treeitem", { name: "Item 1" })).not.toHaveAttribute("aria-expanded");
    await expect(canvas.getByRole("treeitem", { name: "Item 2" })).toHaveAttribute("aria-expanded", "false");
  },
});

export const Selected = meta.story({
  args: { items, modelValue: "reference-image", "onUpdate:modelValue": fn() },
  render: renderWithLocalModel(Tree, "Tree"),
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const image = canvas.getByRole("treeitem", { name: "Reference Image" });
    const full = canvas.getByRole("treeitem", { name: "Full Stitches" });
    await expect(image).toHaveAttribute("aria-selected", "true");

    await userEvent.click(image);
    await expect(image).toHaveAttribute("aria-selected", "true");

    await userEvent.click(full);
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("full");
    await expect(image).toHaveAttribute("aria-selected", "false");
    await expect(full).toHaveAttribute("aria-selected", "true");
  },
});

export const NonSelectable = meta.story({
  args: {
    items: [
      { label: "Layer", defaultExpanded: true, children: [{ label: "Full Stitches", selectable: false }] },
      { label: "Folder", selectable: false },
    ],
    "onUpdate:modelValue": fn(),
  },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const layer = canvas.getByRole("treeitem", { name: "Layer" });
    const stitches = canvas.getByRole("treeitem", { name: "Full Stitches" });
    const folder = canvas.getByRole("treeitem", { name: "Folder" });
    await expect(stitches).not.toHaveAttribute("aria-selected");

    await userEvent.click(folder);
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();

    await userEvent.click(stitches);
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("Layer");
    await expect(layer).toHaveAttribute("aria-selected", "true");
    await expect(stitches).not.toHaveAttribute("aria-selected");
  },
});

export const PointerToggle = meta.story({
  args: { items: nestedItems },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const button = canvas.getByRole("treeitem", { name: "Button" });

    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(button).toHaveAttribute("aria-selected", "true");

    // The chevron is hidden from assistive technology, so no role query finds it.
    const chevron = button.querySelector("[aria-hidden]")!;
    await userEvent.click(chevron);
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(button).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("treeitem", { name: "Button.vue" })).toBeVisible();

    await userEvent.click(chevron);
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("treeitem", { name: "Button.vue" })).toBeNull();
  },
});

export const KeyboardNavigation = meta.story({
  args: { items: nestedItems },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const item = (name: string) => canvas.getByRole("treeitem", { name });

    await userEvent.tab();
    await expect(item("src")).toHaveFocus();

    await userEvent.keyboard("{ArrowUp}");
    await expect(item("src")).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(item("Button")).toHaveFocus();
    await expect(item("Button")).toHaveAttribute("tabindex", "0");
    await expect(item("src")).toHaveAttribute("tabindex", "-1");

    await userEvent.keyboard("{ArrowRight}");
    await expect(item("Button")).toHaveFocus();
    await expect(item("Button")).toHaveAttribute("aria-expanded", "true");

    await userEvent.keyboard("{ArrowRight}");
    await expect(item("Button.vue")).toHaveFocus();

    await userEvent.keyboard("{ArrowRight}");
    await expect(item("Button.vue")).toHaveFocus();

    await userEvent.keyboard("{ArrowLeft}");
    await expect(item("Button")).toHaveFocus();
    await expect(item("Button")).toHaveAttribute("aria-expanded", "true");

    await userEvent.keyboard("{ArrowLeft}");
    await expect(item("Button")).toHaveFocus();
    await expect(item("Button")).toHaveAttribute("aria-expanded", "false");

    await userEvent.keyboard("{ArrowDown}");
    await expect(item("Tree")).toHaveFocus();

    await userEvent.keyboard("{End}");
    await expect(item("package.json")).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}");
    await expect(item("package.json")).toHaveFocus();

    await userEvent.keyboard("{Home}");
    await expect(item("src")).toHaveFocus();
  },
});

export const KeyboardSelection = meta.story({
  args: { items: nestedItems },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const src = canvas.getByRole("treeitem", { name: "src" });
    const components = canvas.getByRole("treeitem", { name: "components" });

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect(src).toHaveAttribute("aria-selected", "true");
    await expect(src).toHaveAttribute("aria-expanded", "true");

    await userEvent.keyboard("{ArrowDown}");
    await expect(components).toHaveAttribute("aria-selected", "false");

    await userEvent.keyboard("[Space]");
    await expect(components).toHaveAttribute("aria-selected", "true");
    await expect(src).toHaveAttribute("aria-selected", "false");
  },
});

export const TabStop = meta.story({
  args: { items, modelValue: "petite" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const layers = canvas.getByRole("treeitem", { name: "My Layers" });
    const selected = canvas.getByRole("treeitem", { name: "Petite Stitches" });

    await userEvent.tab();
    await expect(selected).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await userEvent.tab();
    await expect(selected).toHaveAttribute("tabindex", "0");

    await userEvent.tab({ shift: true });
    await expect(selected).toHaveFocus();

    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect(layers).toHaveAttribute("aria-expanded", "false");

    await userEvent.tab();
    await expect(layers).toHaveAttribute("tabindex", "0");
  },
});

export const Typeahead = meta.story({
  args: { items: nestedItems },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    await userEvent.tab();
    await userEvent.keyboard("tree.s");
    await expect(canvas.getByRole("treeitem", { name: "Tree.spec.ts" })).toHaveFocus();
  },
});

export const InputInsideItem = meta.story({
  render: () => ({
    components: { TreeWithInput },
    template: `<TreeWithInput />`,
  }),
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const input = canvas.getByRole("textbox", { name: "Name" });
    const parent = canvas.getByRole("treeitem", { name: "Parent" });

    input.focus();
    await userEvent.keyboard("s b{ArrowLeft}{ArrowRight}{ArrowDown}{Home}{Enter}");

    await expect(input).toHaveFocus();
    await expect(input).toHaveValue("s b");
    await expect(parent).toHaveAttribute("aria-expanded", "true");
    await expect(parent).toHaveAttribute("aria-selected", "false");
  },
});

export const DisabledItem = meta.story({
  args: {
    items: [
      {
        label: "My Layers",
        defaultExpanded: true,
        children: [{ label: "Full Stitches", disabled: true }, { label: "Petite Stitches" }],
      },
    ],
  },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const full = canvas.getByRole("treeitem", { name: "Full Stitches" });
    const petite = canvas.getByRole("treeitem", { name: "Petite Stitches" });
    await expect(full).toHaveAttribute("aria-disabled", "true");
    await expect(petite).not.toHaveAttribute("aria-disabled");

    await userEvent.click(full);
    await expect(full).toHaveAttribute("aria-selected", "false");

    canvas.getByRole("treeitem", { name: "My Layers" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(petite).toHaveFocus();
  },
});

export const Disabled = meta.story({
  args: { items, disabled: true },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const layers = canvas.getByRole("treeitem", { name: "My Layers" });
    await expect(canvas.getByRole("tree")).toHaveAttribute("aria-disabled", "true");
    await expect(layers).toHaveAttribute("aria-disabled", "true");

    await userEvent.click(layers);
    await expect(layers).toHaveAttribute("aria-selected", "false");

    await userEvent.click(layers.querySelector("[aria-hidden]")!);
    await expect(layers).toHaveAttribute("aria-expanded", "true");

    await userEvent.tab();
    await expect(canvas.getByRole("tree")).not.toContainElement(document.activeElement as HTMLElement);
  },
});
