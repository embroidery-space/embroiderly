import { expect, fn } from "storybook/test";

import preview from "~storybook/preview.ts";
import { renderWithLocalModel } from "~storybook/utils/render-with-local-model";

import InputTags from "./InputTags.vue";
import InputTagsDemo from "./stories/InputTagsDemo.vue";
import InputTagsStates from "./stories/InputTagsStates.vue";
import InputTagsValidation from "./stories/InputTagsValidation.vue";

const COMPONENT_DOCS = `
Turns the typed text into removable tags.

| Key                          | Action                                                                  |
| ---------------------------- | ----------------------------------------------------------------------- |
| \`Enter\`                    | Adds the typed text as a tag                                            |
| \`Backspace\`/\`ArrowLeft\`  | At the start of the input, selects the last tag                         |
| \`ArrowLeft\`/\`ArrowRight\` | Selects the previous/next tag. \`ArrowRight\` on the last tag deselects |
| \`Home\`/\`End\`             | With a tag selected, selects the first/last tag                         |
| \`Backspace\`/\`Delete\`     | Removes the selected tag                                                |
`;

const meta = preview.meta({
  title: "Form/InputTags",
  component: InputTags,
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
    modelValue: ["Apple", "Banana", "Peach"],
    disabled: false,
  },
  render: renderWithLocalModel(InputTagsDemo, "InputTagsDemo"),
});

export const States = meta.story({
  render: () => ({
    components: { InputTagsStates },
    template: `<InputTagsStates />`,
  }),
});

export const Validation = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => ({
    components: { InputTagsValidation },
    template: `<InputTagsValidation />`,
  }),
  async play({ canvas, userEvent }) {
    const input = canvas.getByRole("textbox", { name: "Columns" });

    await userEvent.click(canvas.getByRole("button", { name: "Submit" }));

    const error = await canvas.findByText("Add at least one column");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input.getAttribute("aria-describedby")?.split(" ")).toContain(error.id);

    await userEvent.type(input, "A{Enter}");
    await expect(canvas.getByText("A")).toBeInTheDocument();
    await expect(canvas.queryByText("Add at least one column")).not.toBeInTheDocument();
    await expect(input).not.toHaveAttribute("aria-invalid");
  },
});

export const AddWithEnter = meta.story({
  args: { modelValue: ["Apple"], "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputTags, "InputTags"),
  async play({ canvas, userEvent, args }) {
    const input = canvas.getByRole("textbox");

    await userEvent.type(input, "  Banana {Enter}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(["Apple", "Banana"]);
    await expect(input).toHaveValue("");
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
  },
});

export const EmptyEnter = meta.story({
  args: { "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    await userEvent.type(canvas.getByRole("textbox"), "   {Enter}");
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();
  },
});

export const Duplicate = meta.story({
  args: { modelValue: ["Apple"], "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const input = canvas.getByRole("textbox");

    await userEvent.type(input, "Apple{Enter}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledWith(["Apple", "Apple"]);
    await expect(input).toHaveValue("");
  },
});

export const SelectTags = meta.story({
  args: { modelValue: ["Apple", "Banana", "Peach"] },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const input = canvas.getByRole("textbox");
    const [apple, banana, peach] = canvas.getAllByRole("listitem");

    await userEvent.click(input);
    await expect(canvas.queryByRole("listitem", { current: true })).not.toBeInTheDocument();

    await userEvent.keyboard("{Backspace}");
    await expect(peach).toHaveAttribute("aria-current", "true");
    await expect(input).toHaveFocus();

    await userEvent.keyboard("{ArrowLeft}");
    await expect(banana).toHaveAttribute("aria-current", "true");
    await expect(peach).not.toHaveAttribute("aria-current");

    await userEvent.keyboard("{Home}");
    await expect(apple).toHaveAttribute("aria-current", "true");

    await userEvent.keyboard("{ArrowLeft}");
    await expect(apple).toHaveAttribute("aria-current", "true");

    await userEvent.keyboard("{End}");
    await expect(peach).toHaveAttribute("aria-current", "true");

    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.queryByRole("listitem", { current: true })).not.toBeInTheDocument();
    await expect(input).toHaveFocus();
  },
});

export const SelectTagFromArrowLeft = meta.story({
  args: { modelValue: ["Apple", "Banana"] },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const input = canvas.getByRole("textbox");

    await userEvent.type(input, "ab");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.queryByRole("listitem", { current: true })).not.toBeInTheDocument();

    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect(canvas.getAllByRole("listitem")[1]).toHaveAttribute("aria-current", "true");
  },
});

export const BackspaceKeepsText = meta.story({
  args: { modelValue: ["Apple"], "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const input = canvas.getByRole("textbox");

    await userEvent.type(input, "ab{Backspace}");
    await expect(input).toHaveValue("a");
    await expect(canvas.queryByRole("listitem", { current: true })).not.toBeInTheDocument();
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();
  },
});

export const RemoveWithBackspace = meta.story({
  args: { modelValue: ["Apple", "Banana", "Peach"], "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputTags, "InputTags"),
  async play({ canvas, userEvent, args }) {
    await userEvent.click(canvas.getByRole("textbox"));

    await userEvent.keyboard("{Backspace}{Backspace}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(["Apple", "Banana"]);
    await expect(canvas.getByText("Banana").closest("li")).toHaveAttribute("aria-current", "true");

    await userEvent.keyboard("{Backspace}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(["Apple"]);
    await expect(canvas.getByText("Apple").closest("li")).toHaveAttribute("aria-current", "true");
  },
});

export const RemoveWithDelete = meta.story({
  args: { modelValue: ["Apple", "Banana", "Peach"], "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputTags, "InputTags"),
  async play({ canvas, userEvent, args }) {
    await userEvent.click(canvas.getByRole("textbox"));

    await userEvent.keyboard("{Backspace}{ArrowLeft}{ArrowLeft}{Delete}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(["Banana", "Peach"]);
    await expect(canvas.getByText("Banana").closest("li")).toHaveAttribute("aria-current", "true");

    await userEvent.keyboard("{Delete}{Delete}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith([]);
    await expect(canvas.queryByRole("listitem")).not.toBeInTheDocument();
  },
});

export const DeleteButton = meta.story({
  args: { modelValue: ["Apple", "Banana"], "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputTags, "InputTags"),
  async play({ canvas, userEvent, args }) {
    const button = canvas.getByRole("button", { name: "Delete item Banana" });
    await expect(button).toHaveAttribute("tabindex", "-1");

    await userEvent.click(canvas.getByRole("textbox"));
    await userEvent.tab();
    await expect(button).not.toHaveFocus();

    await userEvent.click(button);
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledWith(["Apple"]);
    await expect(canvas.getByRole("textbox")).toHaveFocus();
  },
});

export const Composition = meta.story({
  args: { "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const input = canvas.getByRole("textbox");

    await userEvent.type(input, "あ");
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true }));
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();
    await expect(input).toHaveValue("あ");

    await userEvent.keyboard("{Enter}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledWith(["あ"]);
  },
});

export const Disabled = meta.story({
  args: { modelValue: ["Apple"], disabled: true, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    await expect(canvas.getByRole("textbox")).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Delete item Apple" })).toBeDisabled();

    await userEvent.type(canvas.getByRole("textbox"), "Hello{Enter}");
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();
  },
});
