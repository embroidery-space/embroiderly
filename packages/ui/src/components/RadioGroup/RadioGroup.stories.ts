import { expect, fn } from "storybook/test";

import preview from "~storybook/preview.ts";

import RadioGroup from "./RadioGroup.vue";
import RadioGroupDemo from "./stories/RadioGroupDemo.vue";
import RadioGroupHorizontal from "./stories/RadioGroupHorizontal.vue";
import RadioGroupStates from "./stories/RadioGroupStates.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA radio group pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) using native \`<input type="radio">\`.

| Key                          | Action                                              |
| ---------------------------- | --------------------------------------------------- |
| \`Tab\`                      | Focuses the checked radio, or the first if none is  |
| \`ArrowDown\`/\`ArrowRight\` | Checks the next radio                               |
| \`ArrowUp\`/\`ArrowLeft\`    | Checks the previous radio                           |
`;

const meta = preview.meta({
  title: "Form/RadioGroup",
  component: RadioGroup,
  parameters: {
    docs: {
      description: {
        component: COMPONENT_DOCS,
      },
    },
  },
});

export const Demo = meta.story({
  render: (args) => ({
    components: { RadioGroupDemo },
    setup: () => ({ args }),
    template: `<RadioGroupDemo v-bind="args" />`,
  }),
  async play({ canvas }) {
    await expect(canvas.getByRole("radiogroup")).toBeInTheDocument();
    await expect(canvas.getByRole("radio", { name: "Option 1" })).toHaveAccessibleDescription("Description 1");
  },
});

export const Horizontal = meta.story({
  render: () => ({
    components: { RadioGroupHorizontal },
    template: `<RadioGroupHorizontal />`,
  }),
});

export const States = meta.story({
  render: () => ({
    components: { RadioGroupStates },
    template: `<RadioGroupStates />`,
  }),
});

export const Selected = meta.story({
  args: {
    items: ["Option 1", "Option 2"],
    "onUpdate:modelValue": fn(),
  },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    await userEvent.click(canvas.getAllByRole("radio")[0]!);
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledWith("Option 1");
  },
});

export const NumberValues = meta.story({
  args: {
    items: [
      { value: 1, label: "One" },
      { value: 2, label: "Two" },
    ],
    "onUpdate:modelValue": fn(),
  },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    await userEvent.click(canvas.getByRole("radio", { name: "Two" }));
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledWith(2);
  },
});

export const Keyboard = meta.story({
  args: {
    items: ["Option 1", "Option 2", "Option 3"],
    "onUpdate:modelValue": fn(),
  },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const [first, second] = canvas.getAllByRole("radio");

    await userEvent.tab();
    await expect(first).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}");
    await expect(second).toHaveFocus();
    await expect(second).toBeChecked();
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("Option 2");
  },
});

export const Disabled = meta.story({
  args: { items: ["Option 1", "Option 2"], disabled: true, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    for (const radio of canvas.getAllByRole("radio")) await expect(radio).toBeDisabled();

    await userEvent.click(canvas.getAllByRole("radio")[0]!);
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();
  },
});
