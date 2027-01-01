import { expect, fn, waitFor } from "storybook/test";

import preview from "~storybook/preview.ts";
import { renderWithLocalModel } from "~storybook/utils/render-with-local-model.ts";

import Select from "./Select.vue";
import type { SelectGroup, SelectItem } from "./Select.vue";
import SelectDemo from "./stories/SelectDemo.vue";
import SelectOpen from "./stories/SelectOpen.vue";
import SelectStates from "./stories/SelectStates.vue";
import SelectVariants from "./stories/SelectVariants.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/).

| Key                       | Action                                               |
| ------------------------- | ---------------------------------------------------- |
| \`Enter\`/\`Space\`       | Opens the popup, or selects the highlighted option   |
| \`ArrowDown\`/\`ArrowUp\` | Opens the popup, or moves the highlight              |
| \`Home\`/\`End\`          | Moves to the first or last option                    |
| Printable characters      | Moves to the matching option                         |
| \`Tab\`                   | Selects the highlighted option and moves focus on    |
| \`Esc\`                   | Closes the popup without changing the value          |
`;

const items: SelectItem[] = [
  { label: "Backlog", value: "backlog" },
  { label: "Todo", value: "todo" },
  { label: "In Progress", value: "in-progress" },
  { label: "Done", value: "done" },
  { label: "Cancelled", value: "cancelled" },
];

const richItems: SelectGroup[] = [
  {
    label: "Active",
    items: [
      { label: "Backlog", value: "backlog" },
      { label: "Todo", value: "todo" },
      { label: "In Progress", value: "in-progress" },
    ],
  },
  {
    label: "Closed",
    items: [
      { label: "Done", value: "done" },
      { label: "Cancelled", value: "cancelled" },
    ],
  },
];

const meta = preview.meta({
  title: "Form/Select",
  component: Select,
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
    items: richItems,
    variant: "subtle",
    placeholder: "Select a status...",
    loading: false,
    disabled: false,
  },
  render: renderWithLocalModel(SelectDemo, "SelectDemo"),
});

export const Variants = meta.story({
  render: () => ({
    components: { SelectVariants },
    setup: () => ({ items }),
    template: `<SelectVariants :items="items" />`,
  }),
});

export const States = meta.story({
  render: () => ({
    components: { SelectStates },
    setup: () => ({ items }),
    template: `<SelectStates :items="items" />`,
  }),
});

export const Open = meta.story({
  tags: ["!autodocs"],
  args: { items: richItems, modelValue: "todo" },
  render: renderWithLocalModel(SelectOpen, "SelectOpen"),
  async play({ canvas, userEvent }) {
    await userEvent.click(canvas.getByRole("combobox"));
    await waitFor(() => expect(canvas.getByRole("option", { name: "Todo" })).toBeVisible());
  },
});

export const Keyboard = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { items: richItems, "onUpdate:modelValue": fn() },
  render: renderWithLocalModel(SelectDemo, "SelectDemo"),
  async play({ canvas, userEvent, args }) {
    const combobox = canvas.getByRole("combobox");
    const option = (name: string) => canvas.getByRole("option", { name });
    const expectHighlighted = (name: string) =>
      waitFor(() => expect(combobox).toHaveAttribute("aria-activedescendant", option(name).id));

    await expect(combobox).toHaveAttribute("aria-haspopup", "listbox");
    await expect(combobox).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("option")).not.toBeInTheDocument();

    await userEvent.tab();
    await expect(combobox).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await expectHighlighted("Backlog");
    await expect(combobox).toHaveAttribute("aria-expanded", "true");
    await expect(combobox).toHaveAttribute("aria-controls", canvas.getByRole("listbox").id);
    await expect(canvas.getByRole("group", { name: "Active" })).toBeVisible();

    await userEvent.keyboard("{ArrowDown}");
    await expectHighlighted("Todo");

    // The highlight doesn't wrap.
    await userEvent.keyboard("{End}");
    await expectHighlighted("Cancelled");
    await userEvent.keyboard("{ArrowDown}");
    await expectHighlighted("Cancelled");

    await userEvent.keyboard("{Home}");
    await expectHighlighted("Backlog");

    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("todo");
    await expect(combobox).toHaveAttribute("aria-expanded", "false");
    await expect(combobox).toHaveTextContent("Todo");
    await expect(combobox).toHaveFocus();

    await userEvent.keyboard(" ");
    await expectHighlighted("Todo");
    await expect(option("Todo")).toHaveAttribute("aria-selected", "true");

    await userEvent.keyboard("{ArrowDown}{Escape}");
    await expect(combobox).toHaveAttribute("aria-expanded", "false");
    await expect(combobox).toHaveTextContent("Todo");

    await userEvent.keyboard("{ArrowDown}");
    await expectHighlighted("Todo");
    await userEvent.keyboard("{ArrowDown} ");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("in-progress");
    await expect(combobox).toHaveAttribute("aria-expanded", "false");

    await userEvent.keyboard("{ArrowUp}");
    await expectHighlighted("In Progress");
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.tab();
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("done");
    await expect(combobox).toHaveAttribute("aria-expanded", "false");
    await expect(combobox).not.toHaveFocus();
  },
});

export const Typeahead = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { items, "onUpdate:modelValue": fn() },
  render: renderWithLocalModel(SelectDemo, "SelectDemo"),
  async play({ canvas, userEvent, args }) {
    const combobox = canvas.getByRole("combobox");
    const expectHighlighted = (name: string) =>
      waitFor(() => expect(combobox).toHaveAttribute("aria-activedescendant", canvas.getByRole("option", { name }).id));

    await userEvent.tab();
    await userEvent.keyboard("d");
    await expectHighlighted("Done");

    await userEvent.keyboard("{Enter}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("done");
  },
});

const onAncestorKeydown = fn();

export const HandledKeysStayInside = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => ({
    components: { SelectDemo },
    setup: () => ({ items, onAncestorKeydown }),
    template: `<div @keydown="onAncestorKeydown"><SelectDemo :items="items" /></div>`,
  }),
  async play({ canvas, userEvent }) {
    onAncestorKeydown.mockClear();
    const combobox = canvas.getByRole("combobox");

    combobox.focus();
    // The first letter opens the popup, and the second one is typed in it.
    await userEvent.keyboard("d");
    await waitFor(() => expect(combobox).toHaveAttribute("aria-expanded", "true"));
    await userEvent.keyboard("o{Escape}");
    await expect(combobox).toHaveAttribute("aria-expanded", "false");
    await expect(onAncestorKeydown).not.toHaveBeenCalled();

    // The select doesn't handle the key, so an app shortcut still can.
    await userEvent.keyboard("{F2}");
    await expect(onAncestorKeydown).toHaveBeenCalledOnce();
  },
});

export const Pointer = meta.story({
  tags: ["!autodocs", "!snapshot"],
  args: { items: richItems, "onUpdate:modelValue": fn() },
  render: renderWithLocalModel(SelectDemo, "SelectDemo"),
  async play({ canvas, userEvent, args }) {
    const combobox = canvas.getByRole("combobox");

    await userEvent.click(combobox);
    await waitFor(() => expect(combobox).toHaveAttribute("aria-expanded", "true"));

    await userEvent.click(combobox);
    await waitFor(() => expect(combobox).toHaveAttribute("aria-expanded", "false"));

    await userEvent.click(combobox);
    await userEvent.click(canvas.getByRole("option", { name: "Done" }));
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("done");
    await expect(combobox).toHaveAttribute("aria-expanded", "false");
    await expect(combobox).toHaveTextContent("Done");
    await expect(combobox).toHaveFocus();

    // Only real input light-dismisses a popover, so this checks the `popover` value that tells the browser to do it.
    await userEvent.click(combobox);
    await expect(canvas.getByRole("listbox").closest("[popover]")).toHaveAttribute("popover", "auto");

    // The selected option closes the popup too.
    await userEvent.click(canvas.getByRole("option", { name: "Done" }));
    await expect(combobox).toHaveAttribute("aria-expanded", "false");
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledTimes(1);
  },
});
