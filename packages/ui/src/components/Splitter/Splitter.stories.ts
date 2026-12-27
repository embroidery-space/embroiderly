import { expect, fn, waitFor } from "storybook/test";
import { reactive } from "vue";

import preview from "~storybook/preview.ts";

import Splitter from "./Splitter.vue";
import SplitterCollapsible from "./stories/SplitterCollapsible.vue";
import SplitterDemo from "./stories/SplitterDemo.vue";
import SplitterFill from "./stories/SplitterFill.vue";
import SplitterMenu from "./stories/SplitterMenu.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA window splitter pattern](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/).
Only the horizontal layout is supported.

| Key                            | Action                                                                                  |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| \`ArrowLeft\` / \`ArrowRight\` | Moves the handle                                                                        |
| \`Home\`                       | Sets the panel to its smallest size, which collapses a \`collapsible\` panel            |
| \`End\`                        | Sets the panel to its largest size                                                      |
| \`Enter\`                      | Collapses a \`collapsible\` panel, or expands it back to the size before the collapse   |
`;

const meta = preview.meta({
  title: "Layout/Splitter",
  component: Splitter,
  parameters: {
    docs: {
      description: {
        component: COMPONENT_DOCS,
      },
    },
  },
});

/** Waits for the handle to report the size, because the panels are measured asynchronously. */
function expectSize(handle: HTMLElement, size: number) {
  return waitFor(() => expect(handle).toHaveAttribute("aria-valuenow", String(size)));
}

const onResize = fn();
const onSelect = fn();

export const Demo = meta.story({
  render: () => ({
    components: { SplitterDemo },
    template: `<SplitterDemo />`,
  }),
});

export const Collapsible = meta.story({
  render: () => ({
    components: { SplitterCollapsible },
    setup: () => ({ onResize }),
    template: `<SplitterCollapsible @resize="onResize" />`,
  }),
});

export const Keyboard = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: Collapsible.input.render,
  async play({ canvas, userEvent }) {
    onResize.mockClear();

    const handle = canvas.getByRole("separator", { name: "Left panel" });

    await userEvent.tab();
    await expect(handle).toHaveFocus();

    await expect(handle).toHaveAttribute("aria-orientation", "vertical");
    await expect(handle).toHaveAttribute("aria-controls", canvas.getByText("Left").id);
    await expectSize(handle, 120);
    await expect(handle).toHaveAttribute("aria-valuemin", "32");
    // 384px without the borders, the handles, the collapsed right panel and the minimum size of the main panel.
    await expect(handle).toHaveAttribute("aria-valuemax", "292");

    await userEvent.keyboard("{ArrowRight}");
    await expectSize(handle, 136);
    await expect(onResize).toHaveBeenLastCalledWith("left", 136);

    await userEvent.keyboard("{ArrowUp}{ArrowDown}");
    await expect(onResize).toHaveBeenCalledTimes(1);

    await userEvent.keyboard("{ArrowLeft}");
    await expectSize(handle, 120);

    await userEvent.keyboard("{End}");
    await expectSize(handle, 292);
    await expect(onResize).toHaveBeenLastCalledWith("left", 292);
  },
});

export const KeyboardCollapse = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: Collapsible.input.render,
  async play({ canvas, userEvent }) {
    onResize.mockClear();

    const handle = canvas.getByRole("separator", { name: "Left panel" });
    handle.focus();
    await expectSize(handle, 120);

    await userEvent.keyboard("{Enter}");
    await expectSize(handle, 32);
    await expect(canvas.getByText("L")).toBeVisible();

    await userEvent.keyboard("{Enter}");
    await expectSize(handle, 120);
    await expect(canvas.getByText("Left")).toBeVisible();

    await userEvent.keyboard("{Home}");
    await expectSize(handle, 32);
    await expect(onResize).not.toHaveBeenCalled();

    await userEvent.keyboard("{ArrowRight}");
    await expectSize(handle, 100);
    await userEvent.keyboard("{ArrowLeft}");
    await expectSize(handle, 32);
  },
});

export const TrailingPanel = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: Collapsible.input.render,
  async play({ canvas, userEvent }) {
    const handle = canvas.getByRole("separator", { name: "Right panel" });
    handle.focus();
    await expect(handle).toHaveAttribute("aria-controls", canvas.getByText("R").id);
    await expectSize(handle, 32);

    await userEvent.keyboard("{Enter}");
    await expectSize(handle, 100);
    await userEvent.keyboard("{ArrowLeft}");
    await expectSize(handle, 116);
    await userEvent.keyboard("{ArrowRight}");
    await expectSize(handle, 100);
  },
});

export const Drag = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: Collapsible.input.render,
  async play({ canvas, userEvent }) {
    onResize.mockClear();

    const handle = canvas.getByRole("separator", { name: "Left panel" });
    await expectSize(handle, 120);
    const { x, y } = handle.getBoundingClientRect();

    // A press without a move keeps the size in rem.
    await userEvent.pointer([
      { keys: "[MouseLeft>]", target: handle, coords: { clientX: x, clientY: y } },
      { target: handle, coords: { clientX: x, clientY: y } },
      { keys: "[/MouseLeft]", target: handle },
    ]);
    await expect(onResize).not.toHaveBeenCalled();

    await userEvent.pointer([
      { keys: "[MouseLeft>]", target: handle, coords: { clientX: x, clientY: y } },
      { target: handle, coords: { clientX: x + 30, clientY: y } },
    ]);
    await expectSize(handle, 150);
    await expect(onResize).toHaveBeenLastCalledWith("left", 150);

    // Past the halfway point between the minimum and collapsed sizes.
    await userEvent.pointer({ target: handle, coords: { clientX: x - 60, clientY: y } });
    await expectSize(handle, 32);

    await userEvent.pointer([
      { target: handle, coords: { clientX: x + 10, clientY: y } },
      { keys: "[/MouseLeft]", target: handle },
    ]);
    await expectSize(handle, 130);
    await expect(handle).not.toHaveFocus();

    await userEvent.pointer({ target: handle, coords: { clientX: x + 80, clientY: y } });
    await expect(onResize).toHaveBeenLastCalledWith("left", 130);
  },
});

export const FillPanels = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => {
    const props = reactive({ width: 384, showSecond: true });
    return {
      components: { SplitterFill },
      setup: () => ({ props }),
      template: `
        <SplitterFill v-bind="props" />
        <button @click="props.width = 764">Widen</button>
        <button @click="props.showSecond = !props.showSecond">Toggle the second panel</button>
      `,
    };
  },
  async play({ canvas, userEvent }) {
    const handle = canvas.getByRole("separator", { name: "First panel" });
    // 384px without the handle, in halves.
    await expectSize(handle, 190);

    handle.focus();
    await userEvent.keyboard("{Home}");
    await expectSize(handle, 96);

    // The panels keep the 96:284 proportion.
    await userEvent.click(canvas.getByRole("button", { name: "Widen" }));
    await expectSize(handle, 192);

    const toggle = canvas.getByRole("button", { name: "Toggle the second panel" });
    await userEvent.click(toggle);
    await expect(canvas.queryByRole("separator")).toBeNull();
    await expect(canvas.getByText("First").getBoundingClientRect().width).toBe(764);

    await userEvent.click(toggle);
    await expectSize(canvas.getByRole("separator"), 192);
  },
});

export const RootFontSize = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: Collapsible.input.render,
  async play({ canvas }) {
    const handle = canvas.getByRole("separator", { name: "Right panel" });
    await expectSize(handle, 32);

    const root = document.documentElement;
    const { fontSize } = root.style;
    try {
      root.style.fontSize = "20px";
      await expectSize(handle, 40);
      await expect(handle).toHaveAttribute("aria-valuemin", "40");
    } finally {
      root.style.fontSize = fontSize;
    }
  },
});

export const MenuOverHandle = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => ({
    components: { SplitterMenu },
    setup: () => ({ onResize, onSelect }),
    template: `<SplitterMenu @select="onSelect" @resize="onResize" />`,
  }),
  async play({ canvas, userEvent }) {
    onResize.mockClear();
    onSelect.mockClear();

    await userEvent.click(canvas.getByRole("button", { name: "Menu" }));
    const item = await canvas.findByRole("menuitem");
    const itemRect = item.getBoundingClientRect();
    const handleRect = canvas.getByRole("separator").getBoundingClientRect();

    const point = { clientX: handleRect.x + handleRect.width / 2, clientY: itemRect.y + itemRect.height / 2 };
    const target = document.elementFromPoint(point.clientX, point.clientY)!;
    await expect(item).toContainElement(target as HTMLElement);

    await userEvent.pointer([
      { keys: "[MouseLeft>]", target, coords: point },
      { target, coords: { ...point, clientX: point.clientX + 10 } },
      { keys: "[/MouseLeft]", target },
    ]);
    await expect(onSelect).toHaveBeenCalledOnce();
    await expect(onResize).not.toHaveBeenCalled();
  },
});
