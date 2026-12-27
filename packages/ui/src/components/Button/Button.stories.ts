import { expect, fn, waitFor } from "storybook/test";

import preview from "~storybook/preview.ts";

import Button from "./Button.vue";
import ButtonColorsAndVariants from "./stories/ButtonColorsAndVariants.vue";
import ButtonFieldGroup from "./stories/ButtonFieldGroup.vue";
import ButtonIcons from "./stories/ButtonIcons.vue";
import ButtonLinks from "./stories/ButtonLinks.vue";
import ButtonSquare from "./stories/ButtonSquare.vue";

const meta = preview.meta({
  title: "Element/Button",
  component: Button,
});

export const Demo = meta.story({
  args: {
    label: "Button",

    color: "primary",
    variant: "solid",
    size: "md",

    loading: false,
    disabled: false,
    square: false,
  },
});

export const ColorsAndVariants = meta.story({
  render: () => ({
    components: { ButtonColorsAndVariants },
    template: `<ButtonColorsAndVariants />`,
  }),
});

export const Icons = meta.story({
  render: () => ({
    components: { ButtonIcons },
    template: `<ButtonIcons />`,
  }),
});

export const Square = meta.story({
  render: () => ({
    components: { ButtonSquare },
    template: `<ButtonSquare />`,
  }),
});

export const Links = meta.story({
  render: () => ({
    components: { ButtonLinks },
    template: `<ButtonLinks />`,
  }),
});

export const FieldGroup = meta.story({
  render: () => ({
    components: { ButtonFieldGroup },
    template: `<ButtonFieldGroup />`,
  }),
});

export const Native = meta.story({
  args: { label: "Button", onClick: fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const button = canvas.getByRole("button", { name: "Button" });

    await expect(button.tagName).toBe("BUTTON");
    await expect(button).toHaveAttribute("type", "button");

    await userEvent.tab();
    await expect(button).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
});

export const Submit = meta.story({
  args: { label: "Submit", type: "submit" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    await expect(canvas.getByRole("button", { name: "Submit" })).toHaveAttribute("type", "submit");
  },
});

export const Disabled = meta.story({
  args: { label: "Disabled", disabled: true, onClick: fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const button = canvas.getByRole("button", { name: "Disabled" });
    await expect(button).toBeDisabled();

    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

export const InternalLink = meta.story({
  args: { label: "Internal", href: "/about" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    const link = canvas.getByRole("link", { name: "Internal" });

    await expect(link.tagName).toBe("A");
    await expect(link).toHaveAttribute("href", "/about");
    await expect(link).not.toHaveAttribute("rel");
    await expect(link).not.toHaveAttribute("type");
  },
});

export const ExternalLink = meta.story({
  args: { label: "External", href: "https://example.com", target: "_blank" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    const link = canvas.getByRole("link", { name: "External" });

    await expect(link).toHaveAttribute("href", "https://example.com");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  },
});

export const AutoLoading = meta.story({
  args: {
    label: "Submit",
    loadingAuto: true,
    // oxlint-disable-next-line no-promise-executor-return
    onClick: fn(() => new Promise<void>((resolve) => setTimeout(resolve, 300))),
  },
  tags: ["!snapshot"],
  async play({ canvas, userEvent, args }) {
    const button = canvas.getByRole("button");

    await userEvent.click(button);

    await waitFor(() => expect(button).toBeDisabled());
    await expect(args.onClick).toHaveBeenCalledTimes(1);

    await waitFor(() => expect(button).not.toBeDisabled());
  },
});
