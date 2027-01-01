import { expect, fn } from "storybook/test";

import preview from "~storybook/preview.ts";

import Tabs from "./Tabs.vue";
import type { TabsItem } from "./Tabs.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/).

| Key | Action |
| --- | ------ |
| \`Tab\` | Focuses the selected tab, then leaves the tab list |
| \`ArrowLeft\` / \`ArrowRight\` | Focuses the previous or next tab of a horizontal list, and loops |
| \`ArrowUp\` / \`ArrowDown\` | Focuses the previous or next tab of a vertical list, and loops |
| \`Home\` / \`End\` | Focuses the first or last tab |
| \`Enter\` / \`Space\` | Selects the focused tab |
`;

const items: TabsItem[] = [{ label: "Tab 1" }, { label: "Tab 2" }, { label: "Tab 3" }];
const panels = ["Lorem ipsum", "dolor sit amet", "consectetur adipiscing elit"];

function renderWithPanels(args: object) {
  return {
    components: { Tabs },
    setup: () => ({ args, panels }),
    template: `<Tabs v-bind="args"><template #content="{ index }">{{ panels[index] }}</template></Tabs>`,
  };
}

const meta = preview.meta({
  title: "Navigation/Tabs",
  component: Tabs,
  parameters: {
    docs: {
      description: {
        component: COMPONENT_DOCS,
      },
    },
  },
});

export const Demo = meta.story({
  render: renderWithPanels,
  args: {
    items,
    orientation: "horizontal",
    activationMode: "automatic",
    content: true,
  },
});

export const Vertical = meta.story({
  render: renderWithPanels,
  args: { items, orientation: "vertical" },
});

export const AutomaticActivation = meta.story({
  render: renderWithPanels,
  args: { items, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const [first, second, third] = canvas.getAllByRole("tab");
    await expect(canvas.getByRole("tablist")).toHaveAttribute("aria-orientation", "horizontal");
    await expect(first).toHaveAttribute("aria-selected", "true");
    await expect(second).toHaveAttribute("aria-selected", "false");

    let panel = canvas.getByRole("tabpanel", { name: "Tab 1" });
    await expect(panel).toHaveTextContent("Lorem ipsum");
    await expect(first).toHaveAttribute("aria-controls", panel.id);

    await userEvent.tab();
    await expect(first).toHaveFocus();

    await userEvent.keyboard("{ArrowRight}");
    await expect(second).toHaveFocus();
    await expect(second).toHaveAttribute("aria-selected", "true");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("1");
    panel = canvas.getByRole("tabpanel", { name: "Tab 2" });
    await expect(panel).toHaveTextContent("dolor sit amet");

    await userEvent.keyboard("{ArrowDown}");
    await expect(second).toHaveFocus();

    await userEvent.keyboard("{End}");
    await expect(third).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(first).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(third).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(first).toHaveFocus();
    await expect(first).toHaveAttribute("aria-selected", "true");

    await userEvent.tab();
    await expect(canvas.getByRole("tabpanel", { name: "Tab 1" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(first).toHaveFocus();
  },
});

export const ManualActivation = meta.story({
  args: { items, activationMode: "manual", "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const [first, second, third] = canvas.getAllByRole("tab");

    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    await expect(second).toHaveFocus();
    await expect(first).toHaveAttribute("aria-selected", "true");
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();

    // Leaving the list moves the tab stop back to the selected tab.
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    await expect(first).toHaveFocus();

    await userEvent.keyboard("{ArrowRight}{Enter}");
    await expect(second).toHaveAttribute("aria-selected", "true");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("1");

    await userEvent.keyboard("{ArrowRight} ");
    await expect(third).toHaveAttribute("aria-selected", "true");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("2");

    await userEvent.click(first!);
    await expect(first).toHaveAttribute("aria-selected", "true");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("0");
  },
});

export const VerticalKeyboard = meta.story({
  args: { items, orientation: "vertical" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const [first, second] = canvas.getAllByRole("tab");
    await expect(canvas.getByRole("tablist")).toHaveAttribute("aria-orientation", "vertical");

    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    await expect(second).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(second).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(first).toHaveFocus();
  },
});

export const WithoutContent = meta.story({
  args: { items, content: false },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    await expect(canvas.queryByRole("tabpanel")).toBeNull();
    for (const tab of canvas.getAllByRole("tab")) await expect(tab).not.toHaveAttribute("aria-controls");
  },
});
