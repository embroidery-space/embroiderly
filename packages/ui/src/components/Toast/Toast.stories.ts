import { delay } from "es-toolkit";
import { expect, fireEvent, fn, screen, waitFor, within } from "storybook/test";

import preview from "~storybook/preview.ts";

import ToastColors from "./stories/ToastColors.vue";
import ToastDemo from "./stories/ToastDemo.vue";
import ToastDynamic from "./stories/ToastDynamic.vue";
import ToastOverDialog from "./stories/ToastOverDialog.vue";
import Toast from "./Toast.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA alert pattern](https://www.w3.org/WAI/ARIA/apg/patterns/alert/).

| Key                  | Action                                            |
| -------------------- | ------------------------------------------------- |
| \`Tab\`              | Moves through the action and close buttons        |
| \`Enter\`, \`Space\` | Activates the focused button and closes the toast |
| \`Esc\`              | Closes the toast that has focus                   |
`;

const meta = preview.meta({
  title: "Overlay/Toast",
  component: Toast,
  render: (args) => ({
    components: { ToastDynamic },
    setup: () => ({ args }),
    template: `<ToastDynamic v-bind="args" />`,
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
    title: "Toast Title",
    description: "This is a description of the toast.",

    color: "primary",
    type: "foreground",

    duration: 5000,
    paused: true,

    actions: [{ label: "Retry", color: "neutral", variant: "outline" }],
  },
  render: (args) => ({
    components: { ToastDemo },
    setup: () => ({ args }),
    template: `<ToastDemo v-bind="args" />`,
  }),
});

export const Colors = meta.story({
  render: () => ({
    components: { ToastColors },
    template: `<ToastColors />`,
  }),
});

export const Dynamic = meta.story({
  tags: ["!snapshot"],
  parameters: {
    docs: {
      // Each inline story on the docs page has its own `App`, and all of them would show the shared toasts.
      story: { inline: false, height: "640px" },
    },
  },
});

export const Limit = meta.story({
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    // The live region exists before the first toast, otherwise screen readers may not announce it.
    const region = canvas.getByRole("region", { name: "Notifications" });
    await expect(region).toHaveAttribute("aria-live", "polite");
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument();

    const addButton = canvas.getByRole("button", { name: "Add Toast" });
    for (let i = 0; i < 6; i++) await userEvent.click(addButton);

    await waitFor(() => expect(canvas.getAllByRole("alert")).toHaveLength(5));
    await expect(canvas.queryByText("Toast #1")).not.toBeInTheDocument();
    await expect(canvas.getByText("Toast #6")).toBeVisible();
  },
});

export const Foreground = meta.story({
  args: { type: "foreground" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    await userEvent.click(canvas.getByRole("button", { name: "Add Toast" }));

    await expect(canvas.getByRole("alert")).toHaveTextContent("Toast #1This is toast number 1.");
    await expect(canvas.queryByRole("status")).not.toBeInTheDocument();
  },
});

export const Background = meta.story({
  args: { type: "background" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    await userEvent.click(canvas.getByRole("button", { name: "Add Toast" }));

    await expect(canvas.getByRole("status")).toHaveTextContent("Toast #1This is toast number 1.");
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
  },
});

export const PauseOnHover = meta.story({
  args: { duration: 500 },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    // The test page may not have focus, and the toasts are paused without it.
    await fireEvent.focus(window);
    await userEvent.click(canvas.getByRole("button", { name: "Add Toast" }));
    const toast = canvas.getByRole("alert");

    await userEvent.hover(toast);
    await delay(700);
    await expect(toast).toBeVisible();

    await userEvent.unhover(toast);
    await waitFor(() => expect(toast).not.toBeInTheDocument());
  },
});

export const PauseOnFocus = meta.story({
  args: { duration: 500 },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    await fireEvent.focus(window);
    await userEvent.click(canvas.getByRole("button", { name: "Add Toast" }));
    const toast = canvas.getByRole("alert");

    canvas.getByRole("button", { name: "Close" }).focus();
    await delay(700);
    await expect(toast).toBeVisible();

    canvas.getByRole("button", { name: "Add Toast" }).focus();
    await waitFor(() => expect(toast).not.toBeInTheDocument());
  },
});

export const PauseOnWindowBlur = meta.story({
  args: { duration: 500 },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    await fireEvent.focus(window);
    await userEvent.click(canvas.getByRole("button", { name: "Add Toast" }));
    const toast = canvas.getByRole("alert");

    await fireEvent.blur(window);
    await delay(700);
    await expect(toast).toBeVisible();

    await fireEvent.focus(window);
    await waitFor(() => expect(toast).not.toBeInTheDocument());
  },
});

export const TimeRemaining = meta.story({
  args: { duration: 1000 },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    await fireEvent.focus(window);
    await userEvent.click(canvas.getByRole("button", { name: "Add Toast" }));

    // The countdown is hidden from assistive technology, because its value changes all the time.
    await expect(canvas.queryByRole("progressbar")).not.toBeInTheDocument();
    const progress = canvas.getByRole("progressbar", { hidden: true });

    await waitFor(() => expect(Number(progress.getAttribute("aria-valuenow"))).toBeLessThan(80));
    await userEvent.hover(canvas.getByRole("alert"));
    const value = progress.getAttribute("aria-valuenow");
    await expect(Number(value)).toBeGreaterThan(0);

    await delay(200);
    await expect(progress).toHaveAttribute("aria-valuenow", value);
  },
});

export const Persistent = meta.story({
  args: { duration: Infinity },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    await fireEvent.focus(window);
    await userEvent.click(canvas.getByRole("button", { name: "Add Toast" }));

    await delay(200);
    await expect(canvas.getByRole("alert")).toBeVisible();
    await expect(canvas.queryByRole("progressbar", { hidden: true })).not.toBeInTheDocument();
  },
});

export const Close = meta.story({
  args: { duration: 500 },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    await fireEvent.focus(window);
    const addButton = canvas.getByRole("button", { name: "Add Toast" });
    await userEvent.click(addButton);
    await userEvent.click(addButton);

    const [first, second] = canvas.getAllByRole("alert");
    await userEvent.click(canvas.getAllByRole("button", { name: "Close" })[0]!);
    await waitFor(() => expect(first).not.toBeInTheDocument());
    await expect(second).toBeVisible();
    await expect(addButton).toHaveFocus();

    // The closed toast had the pointer and focus, but it must not keep the other one paused.
    await waitFor(() => expect(second).not.toBeInTheDocument());
  },
});

export const Keyboard = meta.story({
  args: { duration: Infinity },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const addButton = canvas.getByRole("button", { name: "Add Toast" });
    await userEvent.click(addButton);
    const toast = canvas.getByRole("alert");
    // A new toast doesn't take focus, so `Esc` doesn't close it.
    await expect(addButton).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect(toast).toBeVisible();

    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Close" })).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(toast).not.toBeInTheDocument());
    await expect(addButton).toHaveFocus();

    await userEvent.click(addButton);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.queryByRole("alert")).not.toBeInTheDocument());
  },
});

const onRetry = fn();

export const Actions = meta.story({
  args: { duration: Infinity, actions: [{ label: "Retry", onClick: onRetry }] },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    onRetry.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Add Toast" }));

    await userEvent.click(canvas.getByRole("button", { name: "Retry" }));
    await expect(onRetry).toHaveBeenCalledOnce();
    await waitFor(() => expect(canvas.queryByRole("alert")).not.toBeInTheDocument());
  },
});

export const OverDialog = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => ({
    components: { ToastOverDialog },
    template: `<ToastOverDialog />`,
  }),
  async play({ canvas, userEvent }) {
    const dialog = await screen.findByRole("dialog", { name: "Dialog Title" });
    // The dialog hides the button from assistive technology and blocks the pointer.
    await fireEvent.click(canvas.getByRole("button", { name: "Add Toast", hidden: true }));

    const toast = within(dialog).getByRole("alert");
    await expect(toast).toBeVisible();

    // The fullscreen dialog covers the whole page, so the toast is at this point only if it is above the dialog.
    const close = within(toast).getByRole("button", { name: "Close" });
    const { x, y, width, height } = close.getBoundingClientRect();
    await expect(close.contains(document.elementFromPoint(x + width / 2, y + height / 2))).toBe(true);

    // Everything outside the dialog is inert, so the toast can take focus only inside it.
    close.focus();
    await expect(close).toHaveFocus();

    await userEvent.click(close);
    await waitFor(() => expect(toast).not.toBeInTheDocument());
    await expect(dialog).toBeVisible();

    // The region leaves the dialog together with its toasts when the dialog closes.
    await fireEvent.click(canvas.getByRole("button", { name: "Add Toast", hidden: true }));
    await userEvent.click(within(dialog).getAllByRole("button", { name: "Close" })[0]!);
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    await expect(canvas.getByRole("alert")).toBeVisible();
  },
});
