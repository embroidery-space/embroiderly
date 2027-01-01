import { delay } from "es-toolkit";
import { expect, fireEvent, fn, waitFor } from "storybook/test";

import preview from "~storybook/preview.ts";

import Button from "../Button/Button.vue";

import TooltipDemo from "./stories/TooltipDemo.vue";
import Tooltip from "./Tooltip.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA tooltip pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/).
The tooltip opens on hover and on keyboard focus, and only one tooltip is open at a time.

| Key   | Action                                             |
| ----- | -------------------------------------------------- |
| \`Tab\` | Opens the tooltip of the focused trigger           |
| \`Esc\` | Closes the tooltip and keeps focus on the trigger  |
`;

const meta = preview.meta({
  title: "Overlay/Tooltip",
  component: Tooltip,
  render: (args) => ({
    components: { TooltipDemo },
    setup: () => ({ args }),
    template: `<TooltipDemo v-bind="args" />`,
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
  args: {
    text: "Lorem ipsum",
    shortcut: "Ctrl+B",

    side: "bottom",
    align: "center",

    delayDuration: 700,

    disabled: false,
    open: false,
  },
});

export const Open = meta.story({
  tags: ["!autodocs"],
  args: { ...Demo.input.args, open: true },
  async play({ canvas }) {
    await expect(canvas.getByRole("tooltip")).toBeVisible();
  },
});

export const Hover = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { text: "Lorem ipsum", delayDuration: 100, "onUpdate:open": fn() },
  async play({ canvas, userEvent, args }) {
    const trigger = canvas.getByRole("button", { name: "Button" });
    await expect(trigger).not.toHaveAttribute("aria-describedby");
    // Tooltips share the delay state, so wait out the skip delay after the previous story's tooltip.
    await delay(350);

    await userEvent.hover(trigger);
    await expect(canvas.queryByRole("tooltip")).not.toBeInTheDocument();

    const tooltip = await canvas.findByRole("tooltip", { name: "Lorem ipsum" });
    await expect(tooltip).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-describedby", tooltip.id);
    await expect(args["onUpdate:open"]).toHaveBeenLastCalledWith(true);

    // The pointer can reach the tooltip without closing it.
    await userEvent.hover(tooltip);
    await delay(200);
    await expect(tooltip).toBeVisible();

    await userEvent.unhover(tooltip);
    await waitFor(() => expect(tooltip).not.toBeInTheDocument());
    await expect(trigger).not.toHaveAttribute("aria-describedby");
    await expect(args["onUpdate:open"]).toHaveBeenLastCalledWith(false);
  },
});

export const Keyboard = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { text: "Lorem ipsum" },
  async play({ canvas, userEvent }) {
    const trigger = canvas.getByRole("button", { name: "Button" });

    await userEvent.tab();
    const tooltip = await canvas.findByRole("tooltip");
    await expect(tooltip).toBeVisible();

    await userEvent.keyboard("{Shift}");
    await expect(tooltip).toBeVisible();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(tooltip).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();

    // Blur closes the tooltip.
    await userEvent.tab({ shift: true });
    await userEvent.tab();
    const reopened = await canvas.findByRole("tooltip");
    await userEvent.tab();
    await waitFor(() => expect(reopened).not.toBeInTheDocument());
  },
});

export const Press = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { text: "Lorem ipsum", delayDuration: 0 },
  async play({ canvas, userEvent }) {
    const trigger = canvas.getByRole("button", { name: "Button" });

    await userEvent.hover(trigger);
    const tooltip = await canvas.findByRole("tooltip");

    // `userEvent.click` also focuses the button, and a synthetic focus matches `:focus-visible` unlike a mouse one.
    await fireEvent.pointerDown(trigger);
    await waitFor(() => expect(tooltip).not.toBeInTheDocument());
  },
});

export const SkipDelay = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => ({
    components: { Button, Tooltip },
    template: `
      <Tooltip text="Bold" :delay-duration="100"><Button label="B" /></Tooltip>
      <Tooltip text="Italic" :delay-duration="10000"><Button label="I" /></Tooltip>
    `,
  }),
  async play({ canvas, userEvent }) {
    await userEvent.hover(canvas.getByRole("button", { name: "B" }));
    const bold = await canvas.findByRole("tooltip", { name: "Bold" });

    await userEvent.hover(canvas.getByRole("button", { name: "I" }));
    await expect(await canvas.findByRole("tooltip", { name: "Italic" })).toBeVisible();
    // Only one tooltip is open at a time.
    await waitFor(() => expect(bold).not.toBeInTheDocument());
  },
});

export const Disabled = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { text: "Lorem ipsum", delayDuration: 0, disabled: true },
  async play({ canvas, userEvent }) {
    await userEvent.hover(canvas.getByRole("button", { name: "Button" }));
    await userEvent.tab();
    await expect(canvas.queryByRole("tooltip")).not.toBeInTheDocument();
  },
});
