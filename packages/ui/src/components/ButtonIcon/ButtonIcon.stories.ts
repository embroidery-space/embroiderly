import { expect, fn, waitFor } from "storybook/test";

import preview from "~storybook/preview.ts";

import ButtonIcon from "./ButtonIcon.vue";

const meta = preview.meta({
  title: "Element/ButtonIcon",
  component: ButtonIcon,
});

export const Demo = meta.story({
  args: {
    color: "neutral",
    variant: "ghost",

    icon: "settings",

    tooltip: "Settings",
    shortcut: "Ctrl+,",
    delayDuration: 200,
  },
});

export const Link = meta.story({
  args: { icon: "settings", tooltip: "Documentation", href: "https://example.com", target: "_blank" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    const link = canvas.getByRole("link", { name: "Documentation" });

    await expect(link).toHaveAttribute("href", "https://example.com");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  },
});

export const AutoLoading = meta.story({
  args: {
    icon: "settings",
    tooltip: "Save",
    loadingAuto: true,
    // oxlint-disable-next-line no-promise-executor-return
    onClick: fn(() => new Promise<void>((resolve) => setTimeout(resolve, 300))),
  },
  tags: ["!snapshot"],
  async play({ canvas, userEvent, args }) {
    const button = canvas.getByRole("button", { name: "Save" });

    await userEvent.click(button);

    await waitFor(() => expect(button).toBeDisabled());
    await expect(args.onClick).toHaveBeenCalledTimes(1);

    await waitFor(() => expect(button).not.toBeDisabled());
  },
});
