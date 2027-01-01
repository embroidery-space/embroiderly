import { expect, fn } from "storybook/test";

import preview from "~storybook/preview.ts";

import Pagination from "./Pagination.vue";
import PaginationDemo from "./stories/PaginationDemo.vue";
import PaginationShrinkingTotal from "./stories/PaginationShrinkingTotal.vue";

const COMPONENT_DOCS = `
Navigates between pages of a list. The current page is exposed with \`aria-current="page"\`.
Out-of-range pages are clamped when \`total\` or \`pageSize\` changes.

| Key                 | Action                                  |
| ------------------- | --------------------------------------- |
| \`Tab\`             | Moves focus to the next enabled button  |
| \`Shift+Tab\`       | Moves focus to the previous button      |
| \`Enter\`/\`Space\` | Activates the focused button            |
`;

const meta = preview.meta({
  title: "Navigation/Pagination",
  component: Pagination,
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
    page: 1,
    total: 10,
    pageSize: 1,
  },
  render: (args) => ({
    components: { PaginationDemo },
    setup: () => ({ args }),
    template: `<PaginationDemo v-bind="args" />`,
  }),
  async play({ canvas }) {
    await expect(canvas.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
  },
});

export const Navigation = meta.story({
  args: { page: 1, total: 10, pageSize: 1, "onUpdate:page": fn() },
  render: (args) => ({
    components: { PaginationDemo },
    setup: () => ({ args }),
    template: `<PaginationDemo v-bind="args" />`,
  }),
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    await expect(canvas.getByRole("button", { name: "First page" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Previous page" })).toBeDisabled();

    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(args["onUpdate:page"]).toHaveBeenLastCalledWith(2);
    await expect(canvas.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("button", { name: "Page 1" })).not.toHaveAttribute("aria-current");

    await userEvent.click(canvas.getByRole("button", { name: "Last page" }));
    await expect(args["onUpdate:page"]).toHaveBeenLastCalledWith(10);
    await expect(canvas.getByRole("button", { name: "Page 10" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("button", { name: "Next page" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Last page" })).toBeDisabled();

    await userEvent.click(canvas.getByRole("button", { name: "Previous page" }));
    await expect(args["onUpdate:page"]).toHaveBeenLastCalledWith(9);

    await userEvent.click(canvas.getByRole("button", { name: "First page" }));
    await expect(args["onUpdate:page"]).toHaveBeenLastCalledWith(1);

    await userEvent.click(canvas.getByRole("button", { name: "Page 4" }));
    await expect(args["onUpdate:page"]).toHaveBeenLastCalledWith(4);
  },
});

export const Keyboard = meta.story({
  args: { page: 1, total: 10, pageSize: 1, "onUpdate:page": fn() },
  render: (args) => ({
    components: { PaginationDemo },
    setup: () => ({ args }),
    template: `<PaginationDemo v-bind="args" />`,
  }),
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent, args }) {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Page 1" })).toHaveFocus();

    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Page 2" })).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await expect(args["onUpdate:page"]).toHaveBeenLastCalledWith(2);

    await userEvent.tab();
    await userEvent.keyboard(" ");
    await expect(args["onUpdate:page"]).toHaveBeenLastCalledWith(3);
    await expect(canvas.getByRole("button", { name: "Page 3" })).toHaveAttribute("aria-current", "page");
  },
});

export const Ellipses = meta.story({
  args: { page: 50, total: 1000, pageSize: 10 },
  render: (args) => ({
    components: { PaginationDemo },
    setup: () => ({ args }),
    template: `<PaginationDemo v-bind="args" />`,
  }),
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas }) {
    for (const page of [1, 48, 49, 50, 51, 52, 100]) {
      await expect(canvas.getByRole("button", { name: `Page ${page}` })).toBeInTheDocument();
    }
    await expect(canvas.queryByRole("button", { name: "Page 2" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: "Page 47" })).not.toBeInTheDocument();

    // 4 navigation buttons, 7 pages. The ellipses are hidden from assistive technology.
    await expect(canvas.getAllByRole("button")).toHaveLength(11);
  },
});

export const ClampsPage = meta.story({
  render: () => ({
    components: { PaginationShrinkingTotal },
    template: `<PaginationShrinkingTotal />`,
  }),
  tags: ["!autodocs", "!snapshot"],
  async play({ canvas, userEvent }) {
    await expect(canvas.getByRole("button", { name: "Page 10" })).toHaveAttribute("aria-current", "page");

    await userEvent.click(canvas.getByRole("button", { name: "Shrink" }));
    await expect(canvas.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    await expect(canvas.queryByRole("button", { name: "Page 10" })).not.toBeInTheDocument();
  },
});
