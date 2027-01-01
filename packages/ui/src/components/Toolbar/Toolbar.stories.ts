import { expect } from "storybook/test";

import preview from "~storybook/preview.ts";

import ToolbarDemo from "./stories/ToolbarDemo.vue";
import Toolbar from "./Toolbar.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA toolbar pattern](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/).

| Key                            | Action                                                                  |
| ------------------------------ | ----------------------------------------------------------------------- |
| \`Tab\`                        | Focuses the last focused control, then leaves the toolbar               |
| \`ArrowLeft\` / \`ArrowRight\` | Focuses the previous or next control of a horizontal toolbar, and loops |
| \`ArrowUp\` / \`ArrowDown\`    | Focuses the previous or next control of a vertical toolbar, and loops   |
| \`Home\` / \`End\`             | Focuses the first or last control                                       |
`;

const meta = preview.meta({
  title: "Layout/Toolbar",
  component: Toolbar,
  render: (args) => ({
    components: { ToolbarDemo },
    setup: () => ({ args }),
    template: `<ToolbarDemo v-bind="args" />`,
  }),
  parameters: {
    docs: {
      description: {
        component: COMPONENT_DOCS,
      },
    },
  },
});

export const Demo = meta.story({
  args: { orientation: "horizontal" },
});

export const Vertical = meta.story({
  args: { orientation: "vertical" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    await expect(canvas.getByRole("toolbar", { name: "Tools" })).toHaveAttribute("aria-orientation", "vertical");
    const symbols = canvas.getByRole("button", { name: "Symbols" });
    const stitch = canvas.getByRole("button", { name: "Full Stitch" });
    const menuButton = canvas.getByRole("button", { name: "Full Stitch options" });

    await userEvent.tab();
    await expect(symbols).toHaveFocus();

    // The disabled control is skipped, and the arrows loop.
    await userEvent.keyboard("{ArrowDown}");
    await expect(stitch).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(symbols).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(stitch).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(symbols).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(stitch).toHaveFocus();
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");

    // The arrow that points to the menu opens it, and the menu's keys don't move through the toolbar.
    await userEvent.keyboard("{ArrowRight}");
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowDown}{Escape}");
    await expect(stitch).toHaveFocus();

    // One tab stop: `Tab` leaves the toolbar, and `Shift+Tab` comes back to the same control.
    await userEvent.tab();
    await expect(canvas.getByRole("toolbar").contains(document.activeElement)).toBe(false);
    await userEvent.tab({ shift: true });
    await expect(stitch).toHaveFocus();
  },
});
