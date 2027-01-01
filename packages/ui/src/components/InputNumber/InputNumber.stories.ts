import { expect, fn, waitFor } from "storybook/test";
import { nextTick, ref } from "vue";

import preview from "~storybook/preview.ts";
import { renderWithLocalModel } from "~storybook/utils/render-with-local-model";

import InputNumber from "./InputNumber.vue";
import InputNumberDemo from "./stories/InputNumberDemo.vue";
import InputNumberFieldGroup from "./stories/InputNumberFieldGroup.vue";
import InputNumberOrientations from "./stories/InputNumberOrientations.vue";
import InputNumberRange from "./stories/InputNumberRange.vue";
import InputNumberStates from "./stories/InputNumberStates.vue";
import InputNumberVariants from "./stories/InputNumberVariants.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA spinbutton pattern](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/).
The text is parsed and formatted for the app locale, so a Ukrainian user can type \`0,5\` or \`50 %\`.
The step buttons are not in the Tab order, and they repeat while held.

| Key                 | Action                                          |
| ------------------- | ----------------------------------------------- |
| \`ArrowUp\`         | Increases the value by \`step\`                 |
| \`ArrowDown\`       | Decreases the value by \`step\`                 |
| \`Home\`            | Sets the value to \`min\`, when it is set       |
| \`End\`             | Sets the value to \`max\`, when it is set       |
| \`Enter\` / blur    | Commits the typed text                          |

The mouse wheel steps the value while the field is focused.

**Dragging.** To drag, press the unfocused field and move the pointer horizontally, as in Figma. A click without a drag focuses the field and selects its text. With both \`min\` and \`max\`, dragging across the width of the field covers the whole range, and the field fills up to the value.
`;

const meta = preview.meta({
  title: "Form/InputNumber",
  component: InputNumber,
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
    modelValue: 5,

    variant: "subtle",
    orientation: "vertical",

    min: 0,
    max: 10,
    step: 1,

    increment: true,
    decrement: true,

    disabled: false,
  },
  render: renderWithLocalModel(InputNumberDemo, "InputNumberDemo"),
});

export const Variants = meta.story({
  render: () => ({
    components: { InputNumberVariants },
    template: `<InputNumberVariants />`,
  }),
});

export const Orientations = meta.story({
  render: () => ({
    components: { InputNumberOrientations },
    template: `<InputNumberOrientations />`,
  }),
});

export const Range = meta.story({
  render: () => ({
    components: { InputNumberRange },
    template: `<InputNumberRange />`,
  }),
});

export const States = meta.story({
  render: () => ({
    components: { InputNumberStates },
    template: `<InputNumberStates />`,
  }),
});

export const FieldGroup = meta.story({
  render: () => ({
    components: { InputNumberFieldGroup },
    template: `<InputNumberFieldGroup />`,
  }),
});

export const Filled = meta.story({
  args: { "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputNumber, "InputNumber"),
  async play({ canvas, userEvent, args }) {
    const input = canvas.getByRole("spinbutton");

    await userEvent.clear(input);
    await userEvent.type(input, "42");
    await userEvent.keyboard("{Enter}");

    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(42);
  },
});

export const Commit = meta.story({
  args: { modelValue: 5, min: 0, max: 10, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputNumber, "InputNumber"),
  async play({ canvas, userEvent, args }) {
    const input = canvas.getByRole("spinbutton");

    // Blur commits.
    await userEvent.clear(input);
    await userEvent.type(input, "7");
    await userEvent.tab();
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(7);

    // A value out of range is clamped.
    await userEvent.clear(input);
    await userEvent.type(input, "500{Enter}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(10);
    await expect(input).toHaveValue("10");

    // Unparsable text is reverted and not emitted.
    const calls = (args["onUpdate:modelValue"] as unknown as ReturnType<typeof fn>).mock.calls.length;
    await userEvent.clear(input);
    await userEvent.type(input, "abc{Enter}");
    await expect(input).toHaveValue("10");
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledTimes(calls);

    // Empty text clears the value.
    await userEvent.clear(input);
    await userEvent.keyboard("{Enter}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(null);
  },
});

export const Incremented = meta.story({
  args: { modelValue: 5, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputNumber, "InputNumber"),
  async play({ canvas, userEvent, args }) {
    await userEvent.click(canvas.getByRole("button", { name: "Increment" }));
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledTimes(1);
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledWith(6);
  },
});

export const Decremented = meta.story({
  args: { modelValue: 5, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputNumber, "InputNumber"),
  async play({ canvas, userEvent, args }) {
    await userEvent.click(canvas.getByRole("button", { name: "Decrement" }));
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledTimes(1);
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledWith(4);
  },
});

export const Aria = meta.story({
  args: { modelValue: 5, min: 0, max: 10 },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    const input = canvas.getByRole("spinbutton");
    await expect(input).toHaveAttribute("aria-valuenow", "5");
    await expect(input).toHaveAttribute("aria-valuemin", "0");
    await expect(input).toHaveAttribute("aria-valuemax", "10");
    await expect(input).toHaveAttribute("aria-valuetext", "5");
    await expect(input).toHaveAttribute("aria-roledescription", "Number field");

    // The step buttons are labelled and out of the Tab order.
    for (const name of ["Increment", "Decrement"]) {
      await expect(canvas.getByRole("button", { name })).toHaveAttribute("tabindex", "-1");
    }
  },
});

export const Labels = meta.story({
  args: { modelValue: 5, increment: { label: "Add one" }, decrement: { label: "Remove one" } },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    await expect(canvas.getByRole("button", { name: "Add one" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Remove one" })).toBeInTheDocument();
  },
});

export const WithoutButtons = meta.story({
  args: { modelValue: 5, increment: false, decrement: false },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    await expect(canvas.getByRole("spinbutton")).toBeInTheDocument();
    await expect(canvas.queryAllByRole("button")).toHaveLength(0);
  },
});

export const Bounds = meta.story({
  args: { modelValue: 10, min: 0, max: 10 },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    await expect(canvas.getByRole("button", { name: "Increment" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Decrement" })).toBeEnabled();
  },
});

export const Keyboard = meta.story({
  args: { modelValue: 50, min: 0, max: 100, step: 1, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputNumber, "InputNumber"),
  async play({ canvas, userEvent, args }) {
    const input = canvas.getByRole("spinbutton");
    const onUpdate = args["onUpdate:modelValue"];

    // The step buttons are skipped, so the field is the only tab stop.
    await userEvent.tab();
    await expect(input).toHaveFocus();

    await userEvent.keyboard("{ArrowUp}");
    await expect(onUpdate).toHaveBeenLastCalledWith(51);
    await expect(input).toHaveValue("51");

    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(onUpdate).toHaveBeenLastCalledWith(49);

    await userEvent.keyboard("{Home}");
    await expect(onUpdate).toHaveBeenLastCalledWith(0);

    await userEvent.keyboard("{End}");
    await expect(onUpdate).toHaveBeenLastCalledWith(100);

    // A letter only edits the text: nothing is emitted until it is committed.
    const calls = (onUpdate as unknown as ReturnType<typeof fn>).mock.calls.length;
    await userEvent.keyboard("a");
    await expect(onUpdate).toHaveBeenCalledTimes(calls);
  },
});

export const Wheel = meta.story({
  args: { modelValue: 5, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputNumber, "InputNumber"),
  async play({ canvas, userEvent, args }) {
    const input = canvas.getByRole("spinbutton");
    const onUpdate = args["onUpdate:modelValue"];

    const wheel = (deltaY: number, deltaX = 0) =>
      input.dispatchEvent(new WheelEvent("wheel", { deltaY, deltaX, bubbles: true, cancelable: true }));

    // An unfocused field leaves the wheel to the page.
    wheel(-100);
    await expect(onUpdate).not.toHaveBeenCalled();

    await userEvent.click(input);

    wheel(-100);
    await expect(onUpdate).toHaveBeenLastCalledWith(6);

    wheel(100);
    await expect(onUpdate).toHaveBeenLastCalledWith(5);

    // A mostly horizontal wheel is a scroll.
    wheel(10, 100);
    await expect(onUpdate).toHaveBeenCalledTimes(2);
  },
});

export const Percent = meta.story({
  args: { modelValue: 0.5, step: 0.01, formatOptions: { style: "percent" }, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputNumber, "InputNumber"),
  async play({ canvas, userEvent, args }) {
    const input = canvas.getByRole("spinbutton");
    await expect(input).toHaveValue("50%");

    await userEvent.clear(input);
    await userEvent.type(input, "75{Enter}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(0.75);
    await expect(input).toHaveValue("75%");

    await userEvent.keyboard("{ArrowUp}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(0.76);
  },
});

export const Hold = meta.story({
  args: { modelValue: 0, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputNumber, "InputNumber"),
  async play({ canvas, userEvent, args }) {
    const onUpdate = args["onUpdate:modelValue"] as unknown as ReturnType<typeof fn>;
    const increment = canvas.getByRole("button", { name: "Increment" });

    await userEvent.pointer({ keys: "[MouseLeft>]", target: increment });
    await waitFor(() => expect(onUpdate.mock.calls.length).toBeGreaterThan(3), { timeout: 3000 });
    await userEvent.pointer({ keys: "[/MouseLeft]" });

    // Releasing stops the repeat.
    const calls = onUpdate.mock.calls.length;
    await new Promise((resolve) => {
      setTimeout(resolve, 300);
    });
    await expect(onUpdate).toHaveBeenCalledTimes(calls);
  },
});

export const Drag = meta.story({
  args: { modelValue: 50, min: 0, max: 100, step: 1, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputNumber, "InputNumber"),
  async play({ canvas, userEvent, args }) {
    const input = canvas.getByRole("spinbutton");
    const onUpdate = args["onUpdate:modelValue"];

    // A drag changes the value without focusing the field. Dragging across the whole width covers the whole range.
    const expected = Math.round(50 + (30 * 100) / input.clientWidth);

    await userEvent.pointer([
      { keys: "[MouseLeft>]", target: input, coords: { clientX: 100, clientY: 10 } },
      { coords: { clientX: 130, clientY: 10 } },
      { coords: { clientX: 160, clientY: 10 } },
      { keys: "[/MouseLeft]" },
    ]);
    await expect(onUpdate).toHaveBeenLastCalledWith(expected);
    await expect(input).toHaveValue(String(expected));
    await expect(input).not.toHaveFocus();

    // Small movements are not a drag.
    const calls = (onUpdate as unknown as ReturnType<typeof fn>).mock.calls.length;
    await userEvent.pointer([
      { keys: "[MouseLeft>]", target: input, coords: { clientX: 100, clientY: 10 } },
      { coords: { clientX: 102, clientY: 10 } },
      { keys: "[/MouseLeft]" },
    ]);
    await expect(onUpdate).toHaveBeenCalledTimes(calls);
  },
});

export const Click = meta.story({
  args: { modelValue: 50, min: 0, max: 100, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputNumber, "InputNumber"),
  async play({ canvas, userEvent, args }) {
    const input = canvas.getByRole<HTMLInputElement>("spinbutton");
    const onUpdate = args["onUpdate:modelValue"];

    // A click focuses the field and selects its text.
    await userEvent.click(input);
    await expect(input).toHaveFocus();
    await expect(input.selectionStart).toBe(0);
    await expect(input.selectionEnd).toBe(input.value.length);

    // A focused field is not dragged.
    await userEvent.pointer([
      { keys: "[MouseLeft>]", target: input, coords: { clientX: 100, clientY: 10 } },
      { coords: { clientX: 160, clientY: 10 } },
      { keys: "[/MouseLeft]" },
    ]);
    await expect(onUpdate).not.toHaveBeenCalled();
  },
});

export const ParentRender = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => ({
    components: { InputNumber },
    setup: () => ({ value: ref(5), digits: ref([2]) }),
    template: `
      <InputNumber v-model="value" :format-options="{ maximumFractionDigits: digits[0] }" />
      <button type="button" @click="digits = [2]">Render</button>
    `,
  }),
  async play({ canvas, userEvent }) {
    const input = canvas.getByRole("spinbutton");
    await userEvent.clear(input);
    await userEvent.type(input, "12");

    // The parent passes a new but equal `formatOptions` object, which keeps the text that isn't committed yet.
    canvas.getByRole("button", { name: "Render" }).click();
    await nextTick();
    await expect(input).toHaveValue("12");
  },
});

export const Disabled = meta.story({
  args: { modelValue: 5, disabled: true, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderWithLocalModel(InputNumber, "InputNumber"),
  async play({ canvas, userEvent, args }) {
    await expect(canvas.getByRole("spinbutton")).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Increment" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Decrement" })).toBeDisabled();

    await userEvent.click(canvas.getByRole("spinbutton"));
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();
  },
});
