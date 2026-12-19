import { expect, fn } from "storybook/test";

import preview from "~storybook/preview.ts";

import Editable from "./Editable.vue";
import EditableStates from "./stories/EditableStates.vue";

const COMPONENT_DOCS = `
Switches between a text preview and a text input.

| Key / Event       | Action                                   |
| ----------------- | ---------------------------------------- |
| \`Tab\`           | Focuses the preview                      |
| \`F2\`            | Starts editing from the focused preview  |
| \`Double-click\`  | Starts editing                           |
| \`Enter\`         | Submits the edit and focuses the preview |
| \`Blur\`          | Submits the edit                         |
| \`Escape\`        | Cancels the edit and focuses the preview |
`;

const meta = preview.meta({
  title: "Form/Editable",
  component: Editable,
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
    modelValue: "Hello World!",
    placeholder: "Type something",
    disabled: false,
  },
});

export const States = meta.story({
  render: () => ({
    components: { EditableStates },
    template: `<EditableStates />`,
  }),
  async play({ canvas }) {
    const [, placeholderInput, disabledInput] = canvas.getAllByRole("textbox", { hidden: true });

    // The placeholder shows in the preview and in the input.
    await expect(canvas.getByText("Placeholder")).toBeVisible();
    await expect(placeholderInput).toHaveValue("");
    await expect(placeholderInput).toHaveAttribute("placeholder", "Placeholder");

    // A disabled editable can't be focused or edited.
    await expect(canvas.getByText("Disabled")).not.toHaveAttribute("tabindex");
    await expect(disabledInput).toBeDisabled();
    await expect(disabledInput).not.toBeVisible();
  },
});

export const DoubleClick = meta.story({
  args: { modelValue: "Hello World!", onSubmit: fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const preview = canvas.getByText("Hello World!");
    const input = canvas.getByRole("textbox", { hidden: true });
    await expect(input).not.toBeVisible();

    await userEvent.click(preview);
    await expect(input).not.toBeVisible();

    await userEvent.dblClick(preview);
    await expect(input).toBeVisible();
    await expect(input).toHaveFocus();
    await expect(input).toHaveValue("Hello World!");

    await userEvent.keyboard("Bye{Enter}");
    await expect(args.onSubmit).toHaveBeenCalledWith("Bye");
    await expect(preview).toHaveTextContent("Bye");
    await expect(preview).toHaveFocus();
  },
});

export const F2 = meta.story({
  args: { modelValue: "Hello World!" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const preview = canvas.getByText("Hello World!");
    const input = canvas.getByRole("textbox", { hidden: true });

    await userEvent.tab();
    await expect(preview).toHaveFocus();
    await expect(input).not.toBeVisible();

    await userEvent.keyboard("{F2}");
    await expect(input).toBeVisible();
    await expect(input).toHaveFocus();
  },
});

export const EscapeCancels = meta.story({
  args: { modelValue: "Hello World!", onSubmit: fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const preview = canvas.getByText("Hello World!");
    const input = canvas.getByRole("textbox", { hidden: true });

    await userEvent.dblClick(preview);
    await userEvent.keyboard("Bye{Escape}");

    await expect(args.onSubmit).not.toHaveBeenCalled();
    await expect(input).not.toBeVisible();
    await expect(preview).toHaveFocus();

    // The cancelled text is gone.
    await userEvent.keyboard("{F2}");
    await expect(input).toHaveValue("Hello World!");
  },
});

export const BlurSubmits = meta.story({
  args: { modelValue: "Hello World!", onSubmit: fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const preview = canvas.getByText("Hello World!");
    const input = canvas.getByRole("textbox", { hidden: true });

    await userEvent.dblClick(preview);
    await userEvent.keyboard("Bye");
    await expect(args.onSubmit).not.toHaveBeenCalled();

    await userEvent.tab();
    await expect(args.onSubmit).toHaveBeenCalledTimes(1);
    await expect(args.onSubmit).toHaveBeenCalledWith("Bye");
    await expect(input).not.toBeVisible();
  },
});

export const Unchanged = meta.story({
  args: { modelValue: "Hello World!", onSubmit: fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const preview = canvas.getByText("Hello World!");
    const input = canvas.getByRole("textbox", { hidden: true });

    await userEvent.dblClick(preview);
    await userEvent.keyboard("{Enter}");

    await expect(args.onSubmit).not.toHaveBeenCalled();
    await expect(input).not.toBeVisible();
  },
});

export const Composition = meta.story({
  args: { modelValue: "", placeholder: "Name", onSubmit: fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const preview = canvas.getByText("Name");
    const input = canvas.getByRole("textbox", { hidden: true });

    await userEvent.dblClick(preview);
    await userEvent.type(input, "あ");
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true }));
    await expect(args.onSubmit).not.toHaveBeenCalled();
    await expect(input).toBeVisible();

    await userEvent.keyboard("{Enter}");
    await expect(args.onSubmit).toHaveBeenCalledWith("あ");
  },
});

const onKeydown = fn();

export const KeystrokesStayInInput = meta.story({
  args: { modelValue: "Hello World!" },
  tags: ["!autodocs", "!snapshot"],
  render: (args) => ({
    components: { Editable },
    setup: () => ({ args, onKeydown }),
    template: `
      <div @keydown="onKeydown">
        <Editable v-bind="args" />
      </div>
    `,
  }),
  async play({ canvas, userEvent }) {
    const preview = canvas.getByText("Hello World!");

    await userEvent.dblClick(preview);
    await userEvent.keyboard("abc{ArrowLeft}{Backspace}{Escape}");

    await expect(onKeydown).not.toHaveBeenCalled();
  },
});
