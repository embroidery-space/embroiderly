import { expect, fn, waitFor } from "storybook/test";

import preview from "~storybook/preview.ts";

import Popover from "./Popover.vue";
import PopoverControls from "./stories/PopoverControls.vue";
import PopoverDemo from "./stories/PopoverDemo.vue";
import PopoverOpen from "./stories/PopoverOpen.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/), with non-modal \`dialog\` content.

| Key                 | Action                                        |
| ------------------- | --------------------------------------------- |
| \`Enter\`/\`Space\` | On the trigger, opens or closes the popover   |
| \`Tab\`             | Moves focus through the content and out of it |
| \`Esc\`             | Closes the popover and focuses the trigger    |
`;

const meta = preview.meta({
  title: "Overlay/Popover",
  component: Popover,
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
    side: "bottom",
    align: "center",
    open: false,
    pinned: false,
  },
  render: (args) => ({
    components: { PopoverDemo },
    setup: () => ({ args }),
    template: `<PopoverDemo v-bind="args" />`,
  }),
});

export const Open = meta.story({
  tags: ["!autodocs"],
  args: { open: true },
  render: (args) => ({
    components: { PopoverOpen },
    setup: () => ({ args }),
    template: `<PopoverOpen v-bind="args" />`,
  }),
  async play({ canvas }) {
    await expect(canvas.getByRole("dialog")).toBeVisible();
  },
});

const renderControls = (args: Record<string, unknown>) => ({
  components: { PopoverControls },
  setup: () => ({ args }),
  template: `<PopoverControls v-bind="args" />`,
});

export const Keyboard = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { "onUpdate:open": fn() },
  render: renderControls,
  async play({ canvas, userEvent, args }) {
    const trigger = canvas.getByRole("button", { name: "Open Popover" });
    await expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("textbox")).not.toBeInTheDocument();

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect(args["onUpdate:open"]).toHaveBeenLastCalledWith(true);

    const dialog = canvas.getByRole("dialog", { name: "Open Popover" });
    await expect(dialog).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(trigger).toHaveAttribute("aria-controls", dialog.id);
    await waitFor(() => expect(canvas.getByRole("textbox")).toHaveFocus());

    // A key that isn't handled keeps the popover open.
    await userEvent.keyboard("a");
    await expect(dialog).toBeVisible();

    await userEvent.keyboard("{Escape}");
    await expect(args["onUpdate:open"]).toHaveBeenLastCalledWith(false);
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
});

// Only real input light-dismisses a popover, so these stories check the `popover` value that tells the browser whether to.
export const LightDismiss = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: renderControls,
  async play({ canvas, userEvent }) {
    const trigger = canvas.getByRole("button", { name: "Open Popover" });
    await userEvent.click(trigger);
    const dialog = canvas.getByRole("dialog");
    await expect(dialog).toHaveAttribute("popover", "auto");

    await userEvent.click(trigger);
    await waitFor(() => expect(dialog).not.toBeVisible());
  },
});

export const Escape = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: renderControls,
  async play({ canvas, userEvent }) {
    const trigger = canvas.getByRole("button", { name: "Open Popover" });

    // With focus on the trigger.
    await userEvent.click(trigger);
    const dialog = canvas.getByRole("dialog");
    trigger.focus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(dialog).not.toBeVisible());

    // With focus outside the popover and its trigger.
    await userEvent.click(trigger);
    canvas.getByRole("textbox").blur();
    await expect(document.body).toHaveFocus();
    // A dialog around the popover listens on an ancestor, so the key must not reach it.
    const onAncestorKeydown = fn();
    window.addEventListener("keydown", onAncestorKeydown);
    await userEvent.keyboard("{Escape}");
    window.removeEventListener("keydown", onAncestorKeydown);
    await waitFor(() => expect(dialog).not.toBeVisible());
    await expect(onAncestorKeydown).not.toHaveBeenCalled();
  },
});

export const Pinned = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { pinned: true },
  render: renderControls,
  async play({ canvas, userEvent }) {
    const trigger = canvas.getByRole("button", { name: "Open Popover" });
    await userEvent.click(trigger);
    const dialog = canvas.getByRole("dialog");
    await expect(dialog).toHaveAttribute("popover", "manual");

    await userEvent.click(canvas.getByRole("textbox"));
    await userEvent.keyboard("{Escape}");
    await expect(dialog).toBeVisible();

    await userEvent.click(trigger);
    await waitFor(() => expect(dialog).not.toBeVisible());
  },
});

export const ContentSlot = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: renderControls,
  async play({ canvas, userEvent }) {
    const trigger = canvas.getByRole("button", { name: "Open Popover" });
    await userEvent.click(trigger);
    const dialog = canvas.getByRole("dialog");

    await userEvent.click(canvas.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(dialog).not.toBeVisible());
    await expect(trigger).toHaveFocus();
  },
});
