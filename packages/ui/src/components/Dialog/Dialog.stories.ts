import { expect, fireEvent, fn, screen, waitFor } from "storybook/test";

import preview from "~storybook/preview.ts";

import Dialog from "./Dialog.vue";
import DialogDemo from "./stories/DialogDemo.vue";
import DialogNestedConfirm from "./stories/DialogNestedConfirm.vue";
import DialogOpen from "./stories/DialogOpen.vue";
import DialogWithInput from "./stories/DialogWithInput.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).
Focus moves into the dialog when it opens, and returns to where it was when it closes.

| Key                       | Action                                                   |
| ------------------------- | -------------------------------------------------------- |
| \`Tab\`/\`Shift\`+\`Tab\` | Moves focus through the dialog. The page behind is inert |
| \`Esc\`                   | Closes the dialog if it is \`dismissible\`               |
`;

const meta = preview.meta({
  title: "Overlay/Dialog",
  component: Dialog,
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
    title: "Dialog Title",
    description: "This is a description of the dialog.",

    open: false,
    dismissible: true,
    fullscreen: false,
  },
  render: (args) => ({
    components: { DialogDemo },
    setup: () => ({ args }),
    template: `<DialogDemo v-bind="args" />`,
  }),
});

export const Open = meta.story({
  tags: ["!autodocs"],
  args: { ...Demo.input.args, open: true },
  render: (args) => ({
    components: { DialogOpen },
    setup: () => ({ args }),
    template: `<DialogOpen v-bind="args" />`,
  }),
  async play({ args }) {
    const dialog = await screen.findByRole("dialog", { name: args.title });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleDescription(args.description);
  },
});

export const Keyboard = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { ...Demo.input.args, description: "", onClose: fn(), "onAfter:leave": fn() },
  render: Demo.input.render,
  async play({ canvas, userEvent, args }) {
    const trigger = canvas.getByRole("button", { name: "Open Dialog" });

    await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");

    const dialog = await screen.findByRole("dialog", { name: "Dialog Title" });
    await expect(dialog).not.toHaveAttribute("aria-describedby");
    await expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();

    // Nothing behind the dialog can take focus.
    trigger.focus();
    await expect(trigger).not.toHaveFocus();

    // A key that isn't handled keeps the dialog open.
    await userEvent.keyboard("a");
    await expect(dialog).toBeVisible();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
    await expect(args.onClose).toHaveBeenCalledOnce();
    await expect(args.onClose).toHaveBeenCalledWith(undefined);
    await expect(args["onAfter:leave"]).toHaveBeenCalledOnce();
  },
});

export const EscapeWithoutFocus = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { title: "Dialog Title" },
  render: (args) => ({
    components: { DialogWithInput },
    setup: () => ({ args }),
    template: `<DialogWithInput v-bind="args" />`,
  }),
  async play({ userEvent }) {
    const dialog = await screen.findByRole("dialog");

    (document.activeElement as HTMLElement).blur();
    await expect(document.body).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
  },
});

export const Backdrop = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: EscapeWithoutFocus.input.args,
  render: EscapeWithoutFocus.input.render,
  async play({ userEvent }) {
    const dialog = await screen.findByRole("dialog");
    const content = screen.getByText("Dialog content");

    await userEvent.click(content);
    await expect(dialog).toBeVisible();

    // A text selection that starts inside and ends on the backdrop fires `click` on the dialog.
    await fireEvent.pointerDown(content);
    await fireEvent.click(dialog);
    await expect(dialog).toBeVisible();

    // An event on the backdrop has the dialog itself as the target.
    await userEvent.click(dialog);
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
  },
});

export const NotDismissible = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { ...EscapeWithoutFocus.input.args, dismissible: false },
  render: EscapeWithoutFocus.input.render,
  async play({ userEvent }) {
    const dialog = await screen.findByRole("dialog");

    await userEvent.keyboard("{Escape}{Escape}");
    await expect(dialog).toBeVisible();

    await userEvent.click(dialog);
    await expect(dialog).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
  },
});

const beforeClose = fn<() => Promise<boolean>>();

export const BeforeClose = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { ...EscapeWithoutFocus.input.args, beforeClose },
  render: EscapeWithoutFocus.input.render,
  async play({ userEvent }) {
    beforeClose.mockReset().mockResolvedValue(false);

    const dialog = await screen.findByRole("dialog");
    const closeButton = screen.getByRole("button", { name: "Close" });

    await userEvent.keyboard("{Escape}");
    await expect(beforeClose).toHaveBeenCalledTimes(1);
    await userEvent.click(dialog);
    await expect(beforeClose).toHaveBeenCalledTimes(2);
    await userEvent.click(closeButton);
    await expect(beforeClose).toHaveBeenCalledTimes(3);
    await expect(dialog).toBeVisible();

    beforeClose.mockResolvedValue(true);
    await userEvent.click(closeButton);
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
  },
});

export const SlotClose = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { ...Demo.input.args, beforeClose, onClose: fn() },
  render: Demo.input.render,
  async play({ canvas, userEvent, args }) {
    beforeClose.mockReset().mockResolvedValue(false);

    await userEvent.click(canvas.getByRole("button", { name: "Open Dialog" }));
    const dialog = await screen.findByRole("dialog");

    await userEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    await expect(args.onClose).toHaveBeenCalledOnce();
    await expect(args.onClose).toHaveBeenCalledWith(true);
    await expect(beforeClose).not.toHaveBeenCalled();
  },
});

export const FileInputCancel = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { ...EscapeWithoutFocus.input.args, onClose: fn() },
  render: EscapeWithoutFocus.input.render,
  async play({ args }) {
    const dialog = await screen.findByRole("dialog");

    // The browser fires it when the user closes the file picker without a choice.
    await fireEvent(screen.getByLabelText("File"), new Event("cancel", { bubbles: true }));
    await expect(args.onClose).not.toHaveBeenCalled();
    await expect(dialog).toBeVisible();
  },
});

export const NestedConfirm = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { title: "Dialog Title" },
  render: () => ({
    components: { DialogNestedConfirm },
    template: `<DialogNestedConfirm />`,
  }),
  async play({ canvas, userEvent }) {
    const trigger = canvas.getByRole("button", { name: "Open Dialog" });

    await userEvent.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Dialog Title" });
    const closeButton = screen.getByRole("button", { name: "Close" });

    // `Esc` closes only the confirm dialog.
    await userEvent.keyboard("{Escape}");
    const alertdialog = await screen.findByRole("alertdialog", { name: "Discard Changes" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(alertdialog).not.toBeInTheDocument());
    await expect(dialog).toBeVisible();
    await expect(closeButton).toHaveFocus();

    await userEvent.click(closeButton);
    await userEvent.click(await screen.findByRole("button", { name: "Yes" }));
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    await expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    await expect(trigger).toHaveFocus();
  },
});
