import { expect, fn, waitFor } from "storybook/test";

import preview from "~storybook/preview.ts";
import { renderWithLocalModel } from "~storybook/utils/render-with-local-model.ts";

import InputFile from "./InputFile.vue";
import InputFileStates from "./stories/InputFileStates.vue";
import InputFileValidation from "./stories/InputFileValidation.vue";

const COMPONENT_DOCS = `
A [button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) that opens the system file dialog, with a read-only text input that shows the name of the selected file.

| Key                 | Action                                         |
| ------------------- | ---------------------------------------------- |
| \`Tab\`             | Moves focus from the button to the file name   |
| \`Enter\`/\`Space\` | On the button, opens the file dialog           |
`;

const meta = preview.meta({
  title: "Form/InputFile",
  component: InputFile,
  parameters: {
    docs: {
      description: {
        component: COMPONENT_DOCS,
      },
    },
  },
});

/** The native input is hidden from assistive technology, so it has no role to query by. */
function getNativeInput(canvasElement: HTMLElement) {
  return canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
}

export const Demo = meta.story({});

export const States = meta.story({
  render: () => ({
    components: { InputFileStates },
    template: `<InputFileStates />`,
  }),
});

export const Selecting = meta.story({
  args: { accept: ".oxs", "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputFile, "InputFile"),
  async play({ canvas, canvasElement, userEvent, args }) {
    const nativeInput = getNativeInput(canvasElement);
    await expect(nativeInput).toHaveAttribute("accept", ".oxs");

    const file = new File(["pattern"], "pattern.oxs");
    await userEvent.upload(nativeInput, file);
    await expect(canvas.getByRole("textbox")).toHaveValue("pattern.oxs");
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledTimes(1);
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledWith(file);

    // The reset of the native input lets the user select the same file again.
    await expect(nativeInput.files).toHaveLength(0);
    await userEvent.upload(nativeInput, new File(["edited"], "pattern.oxs"));
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledTimes(2);
  },
});

export const SavedFileName = meta.story({
  args: { modelValue: new File([], "selected.oxs"), fileName: "saved.oxs" },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    const input = canvas.getByRole("textbox");
    await expect(input).toHaveValue("saved.oxs");
    await expect(input).toHaveAttribute("readonly");
  },
});

export const Keyboard = meta.story({
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, canvasElement, userEvent }) {
    const onOpen = fn((event: Event) => event.preventDefault());
    getNativeInput(canvasElement).addEventListener("click", onOpen);

    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Choose file" })).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await expect(onOpen).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(" ");
    await expect(onOpen).toHaveBeenCalledTimes(2);

    await userEvent.tab();
    await expect(canvas.getByRole("textbox")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(onOpen).toHaveBeenCalledTimes(2);
  },
});

export const Validation = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => ({
    components: { InputFileValidation },
    template: `<InputFileValidation />`,
  }),
  async play({ canvas, canvasElement, userEvent }) {
    const button = canvas.getByRole("button", { name: "Template Choose file" });
    const input = canvas.getByRole("textbox", { name: "Template" });
    await expect(button).not.toHaveAttribute("aria-describedby");

    await userEvent.click(canvas.getByRole("button", { name: "Submit" }));
    await canvas.findByText("Template is required");
    await expect(button).toHaveAccessibleDescription("Template is required");
    await expect(input).toHaveAccessibleDescription("Template is required");
    await expect(input).toHaveAttribute("aria-invalid", "true");

    await userEvent.upload(getNativeInput(canvasElement), new File([], "pattern.oxs"));
    await waitFor(() => expect(canvas.queryByText("Template is required")).not.toBeInTheDocument());
    await expect(input).toHaveValue("pattern.oxs");
    await expect(input).not.toHaveAttribute("aria-invalid");
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, canvasElement }) {
    await expect(canvas.getByRole("button", { name: "Choose file" })).toBeDisabled();
    await expect(canvas.getByRole("textbox")).toBeDisabled();
    await expect(getNativeInput(canvasElement)).toBeDisabled();
  },
});
