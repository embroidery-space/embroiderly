import { expect, fn } from "storybook/test";
import { computed, ref } from "vue";

import preview from "~storybook/preview.ts";

import ContextMenu from "./ContextMenu.vue";
import type { ContextMenuItem } from "./ContextMenu.vue";
import ContextMenuDemo from "./stories/ContextMenuDemo.vue";
import ContextMenuOpen from "./stories/ContextMenuOpen.vue";

const COMPONENT_DOCS = `
Opens a [WAI-ARIA menu](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/) on right-click, at the pointer.
Inside the menu, the keys work as in DropdownMenu.

| Key                           | Action                                                              |
| ----------------------------- | ------------------------------------------------------------------- |
| \`ContextMenu\`/\`Shift+F10\` | Opens the menu and focuses the first item                           |
| \`ArrowDown\`/\`ArrowUp\`     | Moves focus to the next/previous item, wrapping around              |
| \`Home\`/\`End\`              | Moves focus to the first/last item                                  |
| Printable characters          | Moves focus to the next item whose label starts with the typed text |
| \`Enter\`/\`Space\`           | Selects the focused item, or opens its submenu                      |
| \`ArrowRight\`/\`ArrowLeft\`  | Opens/closes a submenu                                              |
| \`Esc\`                       | Closes the menu and returns focus to where it was                   |
`;

function demoItems(showGrid: { value: boolean }, showRulers: { value: boolean }): ContextMenuItem[][] {
  return [
    [
      { icon: "content-cut", label: "Cut", shortcut: "Ctrl+X" },
      { icon: "content-copy", label: "Copy", shortcut: "Ctrl+C" },
      { icon: "content-paste", label: "Paste", shortcut: "Ctrl+V", disabled: true },
    ],
    [
      {
        type: "checkbox",
        label: "Show Grid",
        checked: showGrid.value,
        onSelect(event: Event) {
          event.preventDefault();
          showGrid.value = !showGrid.value;
        },
      },
      {
        type: "checkbox",
        label: "Show Rulers",
        checked: showRulers.value,
        onSelect(event: Event) {
          event.preventDefault();
          showRulers.value = !showRulers.value;
        },
      },
    ],
    [
      {
        label: "More Tools",
        children: [
          [
            { label: "Undo", shortcut: "Ctrl+Z" },
            { label: "Redo", shortcut: "Ctrl+Shift+Z" },
          ],
          [{ label: "Select All", shortcut: "Ctrl+A" }],
        ],
      },
    ],
    [
      { type: "link", label: "Internal Page", href: "#about" },
      { type: "link", label: "External Site", href: "https://example.com", target: "_blank" },
      { type: "link", label: "Disabled Link", href: "https://example.com", disabled: true },
    ],
  ];
}

function renderDemoItems(component: typeof ContextMenuDemo) {
  return (args: Record<string, unknown>) => {
    const showGrid = ref(true);
    const showRulers = ref(false);
    const items = computed(() => demoItems(showGrid, showRulers));
    return {
      components: { Demo: component },
      setup: () => ({ args, items }),
      template: `<Demo v-bind="args" :items="items" />`,
    };
  };
}

function rightClick(userEvent: { pointer: (input: object) => Promise<void> }, target: HTMLElement) {
  const rect = target.getBoundingClientRect();
  return userEvent.pointer({
    keys: "[MouseRight]",
    target,
    coords: { clientX: rect.left + 16, clientY: rect.top + 16 },
  });
}

const meta = preview.meta({
  title: "Overlay/ContextMenu",
  component: ContextMenu,
  parameters: {
    docs: {
      description: {
        component: COMPONENT_DOCS,
      },
    },
  },
});

export const Demo = meta.story({
  render: renderDemoItems(ContextMenuDemo),
});

export const Open = meta.story({
  tags: ["!autodocs"],
  render: renderDemoItems(ContextMenuOpen),
  async play({ canvas, userEvent }) {
    await rightClick(userEvent, canvas.getByText("Right-click here"));
    await expect(canvas.getByRole("menuitem", { name: /Cut/u })).toBeVisible();
  },
});

export const PointerOpen = meta.story({
  args: { "onUpdate:open": fn() },
  tags: ["!autodocs", "!snapshot"],
  render: renderDemoItems(ContextMenuDemo),
  async play({ canvas, userEvent, args }) {
    const area = canvas.getByText("Right-click here");

    await rightClick(userEvent, area);
    const menu = canvas.getByRole("menu");
    await expect(menu).toBeVisible();
    await expect(menu).toHaveFocus();
    await expect(args["onUpdate:open"]).toHaveBeenLastCalledWith(true);

    const areaRect = area.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    await expect(Math.round(menuRect.left - areaRect.left)).toBe(16 + 2);
    await expect(Math.round(menuRect.top - areaRect.top)).toBe(16 - 4);

    await userEvent.keyboard("{Escape}");
    await expect(menu).not.toBeVisible();
    await expect(args["onUpdate:open"]).toHaveBeenLastCalledWith(false);
  },
});

const keyboardOpenOnSelect = fn();

export const KeyboardOpen = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => {
    const items: ContextMenuItem[] = [
      { label: "Rename", onSelect: keyboardOpenOnSelect },
      { label: "Delete", onSelect: keyboardOpenOnSelect },
    ];
    return {
      components: { ContextMenu },
      setup: () => ({ items }),
      template: `
        <ContextMenu :items="items">
          <button type="button">Layer</button>
        </ContextMenu>
      `,
    };
  },
  async play({ canvas, userEvent }) {
    keyboardOpenOnSelect.mockClear();

    const target = canvas.getByRole("button", { name: "Layer" });

    await userEvent.tab();
    await expect(target).toHaveFocus();

    await userEvent.keyboard("{Shift>}{F10}{/Shift}");
    const menu = canvas.getByRole("menu");
    await expect(menu).toBeVisible();
    await expect(canvas.getByRole("menuitem", { name: "Rename" })).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await expect(menu).not.toBeVisible();
    await expect(target).toHaveFocus();

    await userEvent.keyboard("{ContextMenu}");
    await expect(canvas.getByRole("menuitem", { name: "Rename" })).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(keyboardOpenOnSelect).toHaveBeenCalledOnce();
    await expect(menu).not.toBeVisible();
    await expect(target).toHaveFocus();
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  tags: ["!autodocs", "!snapshot"],
  render: renderDemoItems(ContextMenuDemo),
  async play({ canvas, userEvent }) {
    await rightClick(userEvent, canvas.getByText("Right-click here"));
    await expect(canvas.queryByRole("menu")).toBeNull();
  },
});

const shortcutTriggeredOnSelect = fn();

export const ShortcutTriggered = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => {
    const items: ContextMenuItem[][] = [
      [
        { label: "Undo", shortcut: "Control+Z", onSelect: shortcutTriggeredOnSelect },
        { label: "Go to Definition", shortcut: "G-D", onSelect: shortcutTriggeredOnSelect },
        { label: "Pencil", shortcut: "F", onSelect: shortcutTriggeredOnSelect },
        { label: "No Shortcut" },
        {
          label: "Edit",
          children: [{ label: "Redo", shortcut: "Control+Shift+Z", onSelect: shortcutTriggeredOnSelect }],
        },
      ],
    ];
    return {
      components: { ContextMenuDemo },
      setup: () => ({ items }),
      template: `<ContextMenuDemo :items="items" />`,
    };
  },
  async play({ userEvent }) {
    shortcutTriggeredOnSelect.mockClear();

    await userEvent.keyboard("{Control>}z{/Control}");
    await expect(shortcutTriggeredOnSelect).toHaveBeenCalledTimes(1);

    await userEvent.keyboard("gd");
    await expect(shortcutTriggeredOnSelect).toHaveBeenCalledTimes(2);

    await userEvent.keyboard("f");
    await expect(shortcutTriggeredOnSelect).toHaveBeenCalledTimes(3);

    await userEvent.keyboard("{Control>}{Shift>}z{/Shift}{/Control}");
    await expect(shortcutTriggeredOnSelect).toHaveBeenCalledTimes(4);

    await userEvent.keyboard("x");
    await expect(shortcutTriggeredOnSelect).toHaveBeenCalledTimes(4);
  },
});
