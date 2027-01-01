import { expect, fn, waitFor } from "storybook/test";

import preview from "~storybook/preview.ts";
import { renderWithLocalModel } from "~storybook/utils/render-with-local-model.ts";

import Listbox from "./Listbox.vue";
import type { ListboxGroup, ListboxItem } from "./Listbox.vue";
import ListboxDemo from "./stories/ListboxDemo.vue";
import ListboxGrid from "./stories/ListboxGrid.vue";
import ListboxStates from "./stories/ListboxStates.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA listbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/).

| Key                          | Action                                                                                             |
| ---------------------------- | -------------------------------------------------------------------------------------------------- |
| \`Tab\`                      | Focuses the listbox and highlights the last highlighted option, the selected one, or the first one |
| \`ArrowDown\`/\`ArrowUp\`    | Highlights the next or previous option. In a grid, the option below or above                       |
| \`ArrowRight\`/\`ArrowLeft\` | In a grid, highlights the next or previous option                                                  |
| \`Home\`/\`PageUp\`          | Highlights the first option                                                                        |
| \`End\`/\`PageDown\`         | Highlights the last option                                                                         |
| \`Enter\`/\`Space\`          | Selects the highlighted option                                                                     |
| Printable characters         | Highlights the next option whose text starts with the typed characters                             |
| \`Ctrl\` + \`A\`             | Selects all options (\`multiple\`)                                                                 |

With \`multiple\` and \`selectionBehavior: "replace"\`, \`Shift\` with a click or a navigation key selects a range, and \`Ctrl\` with a click toggles an option.
`;

const flatItems: ListboxItem[] = ["Backlog", "Todo", "In Progress", "Done", "Cancelled"];

const months: ListboxItem[] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const statusGroups: ListboxGroup[] = [
  { label: "Active", items: ["Backlog", "Todo"] },
  { label: "Closed", items: ["Done"] },
];

const meta = preview.meta({
  title: "Form/Listbox",
  component: Listbox,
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
    items: flatItems,
    multiple: false,
    selectionBehavior: "toggle",
    columns: undefined,
    disabled: false,
    emptyMessage: undefined,
    highlightOnHover: false,
  },
  render: renderWithLocalModel(ListboxDemo, "ListboxDemo"),
});

export const Groups = meta.story({
  args: { items: statusGroups, modelValue: "Backlog" },
  render: renderWithLocalModel(ListboxDemo, "ListboxDemo"),
});

export const Grid = meta.story({
  args: { items: months, columns: 4, modelValue: "Jun" },
  render: renderWithLocalModel(ListboxGrid, "ListboxGrid"),
});

export const States = meta.story({
  render: () => ({
    components: { ListboxStates },
    setup: () => ({ flatItems }),
    template: `<ListboxStates :items="flatItems" />`,
  }),
});

export const Selected = meta.story({
  args: { items: flatItems, "onUpdate:modelValue": fn() },
  render: renderWithLocalModel(Listbox, "Listbox"),
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const option = canvas.getByRole("option", { name: "Backlog" });

    await userEvent.click(option);
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledWith("Backlog");
    await expect(option).toHaveAttribute("aria-selected", "true");
  },
});

export const Deselected = meta.story({
  args: { items: flatItems, modelValue: "Backlog", "onUpdate:modelValue": fn() },
  render: renderWithLocalModel(Listbox, "Listbox"),
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const option = canvas.getByRole("option", { name: "Backlog" });
    await expect(option).toHaveAttribute("aria-selected", "true");

    await userEvent.click(option);
    await expect(args["onUpdate:modelValue"]).toHaveBeenCalledWith(undefined);
    await expect(option).toHaveAttribute("aria-selected", "false");
  },
});

export const KeyboardNavigation = meta.story({
  args: { items: flatItems, "onUpdate:modelValue": fn() },
  render: renderWithLocalModel(Listbox, "Listbox"),
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const listbox = canvas.getByRole("listbox");
    const option = (name: string) => canvas.getByRole("option", { name });

    await userEvent.tab();
    await expect(listbox).toHaveFocus();
    await expect(listbox).toHaveAttribute("aria-activedescendant", option("Backlog").id);
    await expect(option("Backlog")).toHaveAttribute("data-highlighted");

    await userEvent.keyboard("{ArrowDown}");
    await expect(listbox).toHaveAttribute("aria-activedescendant", option("Todo").id);

    await userEvent.keyboard("{End}");
    await expect(listbox).toHaveAttribute("aria-activedescendant", option("Cancelled").id);

    await userEvent.keyboard("{ArrowDown}");
    await expect(listbox).toHaveAttribute("aria-activedescendant", option("Cancelled").id);

    await userEvent.keyboard("{Home}");
    await expect(listbox).toHaveAttribute("aria-activedescendant", option("Backlog").id);

    await userEvent.keyboard("{ArrowRight}");
    await expect(listbox).toHaveAttribute("aria-activedescendant", option("Backlog").id);

    await userEvent.keyboard("{Enter}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("Backlog");

    await userEvent.keyboard("{ArrowDown}[Space]");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith("Todo");
    await expect(option("Todo")).toHaveAttribute("aria-selected", "true");
  },
});

export const Typeahead = meta.story({
  args: { items: flatItems },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const listbox = canvas.getByRole("listbox");

    await userEvent.tab();
    await userEvent.keyboard("in");
    await expect(listbox).toHaveAttribute(
      "aria-activedescendant",
      canvas.getByRole("option", { name: "In Progress" }).id,
    );
  },
});

export const GridNavigation = meta.story({
  // Jan Feb Mar Apr
  // May Jun Jul Aug
  // Sep Oct
  args: {
    items: months.slice(0, 10),
    columns: 4,
  },
  render: renderWithLocalModel(ListboxGrid, "ListboxGrid"),
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const listbox = canvas.getByRole("listbox");
    const expectHighlighted = (name: string) =>
      expect(listbox).toHaveAttribute("aria-activedescendant", canvas.getByRole("option", { name }).id);

    await userEvent.tab();
    await expectHighlighted("Jan");

    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    await expectHighlighted("Apr");

    await userEvent.keyboard("{ArrowRight}");
    await expectHighlighted("May");

    await userEvent.keyboard("{ArrowDown}");
    await expectHighlighted("Sep");

    await userEvent.keyboard("{ArrowDown}");
    await expectHighlighted("Sep");

    await userEvent.keyboard("{ArrowUp}");
    await expectHighlighted("May");

    await userEvent.keyboard("{ArrowRight}{ArrowDown}");
    await expectHighlighted("Oct");

    await userEvent.keyboard("{ArrowRight}");
    await expectHighlighted("Oct");

    await userEvent.keyboard("{ArrowUp}{ArrowRight}{ArrowDown}");
    await expectHighlighted("Jul");

    await userEvent.keyboard("{End}");
    await expectHighlighted("Oct");

    await userEvent.keyboard("{Home}");
    await expectHighlighted("Jan");
  },
});

export const MultipleToggle = meta.story({
  args: { items: flatItems, multiple: true, "onUpdate:modelValue": fn() },
  render: renderWithLocalModel(Listbox, "Listbox"),
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    await expect(canvas.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true");

    await userEvent.click(canvas.getByRole("option", { name: "Backlog" }));
    await userEvent.click(canvas.getByRole("option", { name: "Done" }));
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(["Backlog", "Done"]);

    await userEvent.click(canvas.getByRole("option", { name: "Backlog" }));
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(["Done"]);
    await expect(canvas.getByRole("option", { name: "Backlog" })).toHaveAttribute("aria-selected", "false");
  },
});

export const SelectAll = meta.story({
  args: { items: flatItems, multiple: true, "onUpdate:modelValue": fn() },
  render: renderWithLocalModel(Listbox, "Listbox"),
  tags: ["!autodocs", "!snapshot"],
  async play({ userEvent, args }) {
    await userEvent.tab();
    await userEvent.keyboard("{Control>}a{/Control}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(flatItems);
  },
});

export const RangeSelection = meta.story({
  args: { items: flatItems, multiple: true, selectionBehavior: "replace", "onUpdate:modelValue": fn() },
  render: renderWithLocalModel(Listbox, "Listbox"),
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const option = (name: string) => canvas.getByRole("option", { name });

    await userEvent.click(option("Todo"));
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(["Todo"]);

    await userEvent.keyboard("{Shift>}");
    await userEvent.click(option("Done"));
    await userEvent.keyboard("{/Shift}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(["Todo", "In Progress", "Done"]);

    await userEvent.keyboard("{Control>}");
    await userEvent.click(option("Backlog"));
    await userEvent.keyboard("{/Control}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(["Todo", "In Progress", "Done", "Backlog"]);

    await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}");
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(["Backlog", "Todo"]);

    await userEvent.click(option("Cancelled"));
    await expect(args["onUpdate:modelValue"]).toHaveBeenLastCalledWith(["Cancelled"]);
  },
});

export const Disabled = meta.story({
  args: { items: flatItems, disabled: true, "onUpdate:modelValue": fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    const listbox = canvas.getByRole("listbox");
    await expect(listbox).toHaveAttribute("aria-disabled", "true");

    await userEvent.click(canvas.getByRole("option", { name: "Backlog" }));
    await expect(args["onUpdate:modelValue"]).not.toHaveBeenCalled();

    await userEvent.tab();
    await expect(listbox).not.toHaveFocus();
  },
});

export const DoubleClicked = meta.story({
  args: { items: flatItems, onOptionDblclick: fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    await userEvent.dblClick(canvas.getByRole("option", { name: "Backlog" }));
    await expect(args.onOptionDblclick).toHaveBeenCalledWith({
      originalEvent: expect.any(MouseEvent),
      item: "Backlog",
    });
  },
});

export const ContextMenu = meta.story({
  args: { items: flatItems, onOptionContextmenu: fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    await userEvent.pointer({ keys: "[MouseRight]", target: canvas.getByRole("option", { name: "Todo" }) });
    await expect(args.onOptionContextmenu).toHaveBeenCalledWith({
      originalEvent: expect.any(MouseEvent),
      item: "Todo",
    });
  },
});

export const Highlighted = meta.story({
  args: { items: flatItems, onOptionHighlight: fn() },
  tags: ["!autodocs", "!snapshot"],
  async play({ userEvent, args }) {
    await userEvent.tab();
    await expect(args.onOptionHighlight).toHaveBeenLastCalledWith({ item: "Backlog" });

    await userEvent.keyboard("{ArrowDown}");
    await expect(args.onOptionHighlight).toHaveBeenLastCalledWith({ item: "Todo" });
  },
});

export const FocusReturn = meta.story({
  args: { items: months, modelValue: "Jan", style: "height: 6rem" },
  tags: ["!autodocs", "!snapshot"],
  render: (args) => ({
    components: { ListboxDemo },
    setup: () => ({ args }),
    template: `<ListboxDemo v-bind="args" />`,
  }),
  async play({ canvas, userEvent }) {
    const listbox = canvas.getByRole("listbox");
    const may = canvas.getByRole("option", { name: "May" });

    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}");
    await expect(may).toHaveAttribute("data-highlighted");

    listbox.scrollTop = listbox.scrollHeight;
    const { scrollTop } = listbox;
    await expect(scrollTop).toBeGreaterThan(0);

    listbox.blur();
    await waitFor(() => expect(may).not.toHaveAttribute("data-highlighted"));
    listbox.focus();
    await waitFor(() => expect(may).toHaveAttribute("data-highlighted"));
    await expect(listbox.scrollTop).toBe(scrollTop);
  },
});

export const GroupNavigation = meta.story({
  args: { items: statusGroups },
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    const listbox = canvas.getByRole("listbox");
    const option = (name: string) => canvas.getByRole("option", { name });

    await expect(canvas.getByRole("group", { name: "Active" })).toContainElement(option("Todo"));
    await expect(canvas.getByRole("group", { name: "Closed" })).toContainElement(option("Done"));

    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(listbox).toHaveAttribute("aria-activedescendant", option("Done").id);
  },
});
