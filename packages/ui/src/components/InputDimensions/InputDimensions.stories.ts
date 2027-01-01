import { expect, fn } from "storybook/test";

import preview from "~storybook/preview.ts";
import { renderWithLocalModel } from "~storybook/utils/render-with-local-model.ts";

import InputDimensions from "./InputDimensions.vue";

const COMPONENT_DOCS = `
Two [spinbuttons](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/) for a width and a height, with a [toggle button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) that locks their aspect ratio.

While the ratio is locked, a change of one dimension recalculates the other one.
The calculated value follows the \`maximumFractionDigits\` (0 by default), \`min\` and \`max\` of its field.

| Key                    | Action                                           |
| ---------------------- | ------------------------------------------------ |
| \`Tab\`                | Moves between the fields and the lock button     |
| \`Space\` / \`Enter\`  | Toggles the lock, when the button has the focus  |
| \`Enter\`              | Commits the typed value, when a field has focus  |
| \`Up\` / \`Down\`      | Increments or decrements the focused field       |
`;

const meta = preview.meta({
  title: "Form/InputDimensions",
  component: InputDimensions,
  parameters: {
    docs: {
      description: {
        component: COMPONENT_DOCS,
      },
    },
  },
});

const fields = {
  widthFieldOptions: { label: "Width" },
  heightFieldOptions: { label: "Height" },
};

export const Demo = meta.story({
  args: {
    width: 800,
    height: 600,

    orientation: "horizontal",
    aspectRatio: undefined,

    disabled: false,

    ...fields,
    widthInputOptions: undefined,
    heightInputOptions: undefined,
  },
});

export const AspectRatioLocked = meta.story({
  args: { width: 100, height: 50, aspectRatio: 2 },
});

export const Vertical = meta.story({
  args: { width: 800, height: 600, orientation: "vertical", ...fields },
});

export const Unlocked = meta.story({
  args: { width: 100, height: 50, ...fields, "onUpdate:width": fn(), "onUpdate:height": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputDimensions, "InputDimensions", ["width", "height"]),
  async play({ canvas, userEvent, args }) {
    const width = canvas.getByRole("spinbutton", { name: "Width" });
    const height = canvas.getByRole("spinbutton", { name: "Height" });

    await userEvent.clear(width);
    await userEvent.type(width, "200{Enter}");

    await expect(width).toHaveValue("200");
    await expect(height).toHaveValue("50");
    await expect(args["onUpdate:width"]).toHaveBeenLastCalledWith(200);
    await expect(args["onUpdate:height"]).not.toHaveBeenCalled();
  },
});

export const Locked = meta.story({
  args: { ...Unlocked.input.args, aspectRatio: 2 },
  tags: ["!autodocs", "!snapshot"],
  render: Unlocked.input.render,
  async play({ canvas, userEvent, args }) {
    const width = canvas.getByRole("spinbutton", { name: "Width" });
    const height = canvas.getByRole("spinbutton", { name: "Height" });

    await userEvent.clear(width);
    await userEvent.type(width, "300{Enter}");

    await expect(height).toHaveValue("150");
    await expect(args["onUpdate:height"]).toHaveBeenLastCalledWith(150);

    await userEvent.clear(height);
    await userEvent.type(height, "40{Enter}");

    await expect(width).toHaveValue("80");
    await expect(args["onUpdate:width"]).toHaveBeenLastCalledWith(80);
  },
});

export const LockKeyboard = meta.story({
  args: { width: 100, height: 50, ...fields },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const width = canvas.getByRole("spinbutton", { name: "Width" });
    const height = canvas.getByRole("spinbutton", { name: "Height" });
    const lock = canvas.getByRole("button", { name: "Lock aspect ratio" });
    await expect(lock).toHaveAttribute("aria-pressed", "false");

    lock.focus();
    await userEvent.keyboard("{Enter}");
    await expect(lock).toHaveAttribute("aria-pressed", "true");
    await expect(lock).toHaveAccessibleName("Lock aspect ratio");

    // The lock keeps the ratio of the size it was turned on with.
    await userEvent.clear(width);
    await userEvent.type(width, "300{Enter}");
    await expect(height).toHaveValue("150");

    lock.focus();
    await userEvent.keyboard(" ");
    await expect(lock).toHaveAttribute("aria-pressed", "false");
  },
});

export const CalculatedPrecision = meta.story({
  args: {
    width: 7.14,
    height: 5.71,
    aspectRatio: 1.25,
    ...fields,
    widthInputOptions: { formatOptions: { maximumFractionDigits: 2 } },
    heightInputOptions: { formatOptions: { maximumFractionDigits: 2 } },
  },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const width = canvas.getByRole("spinbutton", { name: "Width" });
    const height = canvas.getByRole("spinbutton", { name: "Height" });

    await userEvent.clear(width);
    await userEvent.type(width, "7{Enter}");

    await expect(height).toHaveValue("5.6");
  },
});

export const CalculatedBounds = meta.story({
  args: {
    width: 100,
    height: 10,
    aspectRatio: 10,
    ...fields,
    widthInputOptions: { min: 1, max: 200 },
    heightInputOptions: { min: 1, max: 200 },
  },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const width = canvas.getByRole("spinbutton", { name: "Width" });
    const height = canvas.getByRole("spinbutton", { name: "Height" });

    await userEvent.clear(width);
    await userEvent.type(width, "1{Enter}");
    await expect(height).toHaveValue("1");

    await userEvent.clear(height);
    await userEvent.type(height, "100{Enter}");
    await expect(width).toHaveValue("200");
  },
});

export const EmptyValue = meta.story({
  args: Locked.input.args,
  tags: ["!autodocs", "!snapshot"],
  render: Locked.input.render,
  async play({ canvas, userEvent, args }) {
    const width = canvas.getByRole("spinbutton", { name: "Width" });
    const height = canvas.getByRole("spinbutton", { name: "Height" });

    await userEvent.clear(width);
    await userEvent.keyboard("{Enter}");

    await expect(width).toHaveValue("100");
    await expect(height).toHaveValue("50");
    await expect(args["onUpdate:width"]).not.toHaveBeenCalled();
    await expect(args["onUpdate:height"]).not.toHaveBeenCalled();
  },
});

export const InvalidAspectRatio = meta.story({
  args: { width: 0, height: 0, aspectRatio: Number.NaN, ...fields },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    await expect(canvas.getByRole("button", { name: "Lock aspect ratio" })).toHaveAttribute("aria-pressed", "false");
  },
});

export const Disabled = meta.story({
  args: { width: 100, height: 50, disabled: true, ...fields },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    await expect(canvas.getByRole("spinbutton", { name: "Width" })).toBeDisabled();
    await expect(canvas.getByRole("spinbutton", { name: "Height" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Lock aspect ratio" })).toBeDisabled();
  },
});
