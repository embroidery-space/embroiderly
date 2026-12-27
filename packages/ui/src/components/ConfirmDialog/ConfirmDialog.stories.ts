import { expect, fn, screen, waitFor } from "storybook/test";

import preview from "~storybook/preview.ts";

import ConfirmDialog from "./ConfirmDialog.vue";
import ConfirmDialogDemo from "./stories/ConfirmDialogDemo.vue";
import ConfirmDialogOpen from "./stories/ConfirmDialogOpen.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA alert dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/).
The "Cancel" button has the initial focus, and a click outside does nothing.

| Key                       | Action                                                    |
| ------------------------- | --------------------------------------------------------- |
| \`Tab\`/\`Shift\`+\`Tab\` | Moves focus through the buttons. The page behind is inert |
| \`Enter\`/\`Space\`       | Activates the focused button                              |
| \`Esc\`                   | Cancels                                                   |
`;

const meta = preview.meta({
  title: "Overlay/ConfirmDialog",
  component: ConfirmDialog,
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
    title: "Save changes",
    description: "Do you want to save your changes before closing?",

    open: false,
    yesButton: { label: "Yes" },
    noButton: { label: "No" },
  },
  render: (args) => ({
    components: { ConfirmDialogDemo },
    setup: () => ({ args }),
    template: `<ConfirmDialogDemo v-bind="args" />`,
  }),
});

export const Open = meta.story({
  tags: ["!autodocs"],
  args: { ...Demo.input.args, open: true },
  render: (args) => ({
    components: { ConfirmDialogOpen },
    setup: () => ({ args }),
    template: `<ConfirmDialogOpen v-bind="args" />`,
  }),
  async play({ args }) {
    const dialog = await screen.findByRole("alertdialog", { name: args.title });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleDescription(args.description);
    await expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
  },
});

export const Keyboard = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { ...Demo.input.args, onClose: fn(), "onAfter:leave": fn() },
  render: Demo.input.render,
  async play({ canvas, userEvent, args }) {
    const trigger = canvas.getByRole("button", { name: "Open Confirm Dialog" });

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");

    const dialog = await screen.findByRole("alertdialog");
    await userEvent.keyboard("a");
    await expect(dialog).toBeVisible();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    await expect(args.onClose).toHaveBeenCalledOnce();
    await expect(args.onClose).toHaveBeenCalledWith(undefined);
    await expect(args["onAfter:leave"]).toHaveBeenCalledOnce();
    await expect(trigger).toHaveFocus();
  },
});

export const Backdrop = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { ...Demo.input.args, open: true, onClose: fn() },
  render: Demo.input.render,
  async play({ userEvent, args }) {
    const dialog = await screen.findByRole("alertdialog");

    // An event on the backdrop has the dialog itself as the target.
    await userEvent.click(dialog);
    await expect(args.onClose).not.toHaveBeenCalled();
    await expect(dialog).toBeVisible();
  },
});

export const Buttons = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { ...Demo.input.args, onClose: fn() },
  render: Demo.input.render,
  async play({ canvas, userEvent, args }) {
    const results = { Cancel: undefined, No: false, Yes: true };

    for (const [name, value] of Object.entries(results)) {
      await userEvent.click(canvas.getByRole("button", { name: "Open Confirm Dialog" }));
      await userEvent.click(await screen.findByRole("button", { name }));

      await expect(args.onClose).toHaveBeenLastCalledWith(value);
      await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    }
  },
});

export const HiddenButton = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { ...Demo.input.args, open: true, yesButton: { label: "OK" }, noButton: null },
  render: Demo.input.render,
  async play() {
    await screen.findByRole("alertdialog");
    await expect(screen.getByRole("button", { name: "OK" })).toBeVisible();
    await expect(screen.queryByRole("button", { name: "No" })).not.toBeInTheDocument();
  },
});
