import { expect, fn, waitFor } from "storybook/test";

import preview from "~storybook/preview.ts";

import Menubar from "./Menubar.vue";
import type { MenubarMenu } from "./Menubar.vue";
import MenubarDemo from "./stories/MenubarDemo.vue";
import MenubarOpen from "./stories/MenubarOpen.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA menubar pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/).
The triggers share one tab stop. Each menu works as in DropdownMenu.
While a menu is open, hovering another trigger opens its menu instead.
Menus marked \`hidden\` are left out, together with their shortcuts.

| Key                               | Action                                                                    |
| --------------------------------- | ------------------------------------------------------------------------- |
| \`ArrowRight\`/\`ArrowLeft\`      | On a trigger, moves focus to the next/previous trigger                    |
| \`Home\`/\`End\`                  | On a trigger, moves focus to the first/last trigger                       |
| \`Enter\`/\`Space\`/\`ArrowDown\` | On a trigger, opens its menu and focuses the first item                   |
| \`ArrowRight\`/\`ArrowLeft\`      | In a menu, opens the next/previous menu, unless it opens/closes a submenu |
| \`Esc\`                           | Closes the menu and focuses its trigger                                   |
`;

const demoMenus: MenubarMenu[] = [
  {
    label: "File",
    items: [
      [
        { label: "New", shortcut: "Ctrl+N" },
        { label: "Open", shortcut: "Ctrl+O" },
      ],
      [
        { label: "Save", shortcut: "Ctrl+S" },
        { label: "Save As", shortcut: "Ctrl+Shift+S" },
      ],
      [{ label: "Exit" }],
    ],
  },
  {
    label: "Edit",
    items: [
      [
        { label: "Undo", shortcut: "Ctrl+Z" },
        { label: "Redo", shortcut: "Ctrl+Shift+Z" },
      ],
      [
        { icon: "content-cut", label: "Cut", shortcut: "Ctrl+X" },
        { icon: "content-copy", label: "Copy", shortcut: "Ctrl+C" },
        { icon: "content-paste", label: "Paste", shortcut: "Ctrl+V" },
      ],
    ],
  },
  {
    label: "View",
    items: [
      { type: "checkbox", label: "Show Grid", checked: true },
      { type: "checkbox", label: "Show Rulers", checked: false },
    ],
  },
  {
    label: "Help",
    items: [
      {
        label: "Documentation",
        children: [{ label: "Getting Started" }, { label: "API Reference" }],
      },
      { type: "separator" },
      { label: "About" },
      { type: "separator" },
      { type: "link", label: "Internal Page", href: "#about" },
      { type: "link", label: "External Site", href: "https://example.com", target: "_blank" },
      { type: "link", label: "Disabled Link", href: "https://example.com", disabled: true },
    ],
  },
];

const meta = preview.meta({
  title: "Navigation/Menubar",
  component: Menubar,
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
    components: { MenubarDemo },
    setup: () => ({ args, menus: demoMenus }),
    template: `<MenubarDemo v-bind="args" :menus="menus" />`,
  }),
});

export const Open = meta.story({
  tags: ["!autodocs"],
  render: (args) => ({
    components: { MenubarOpen },
    setup: () => ({ args, menus: demoMenus }),
    template: `<MenubarOpen v-bind="args" :menus="menus" />`,
  }),
  async play({ canvas, userEvent }) {
    await userEvent.click(canvas.getByRole("menuitem", { name: "File" }));
    await expect(canvas.getByRole("menuitem", { name: /New/u })).toBeVisible();
  },
});

export const DisabledMenu = meta.story({
  tags: ["!autodocs"],
  render: (args) => ({
    components: { MenubarDemo },
    // oxlint-disable-next-line oxc/no-map-spread
    setup: () => ({ args, menus: demoMenus.map((menu) => ({ ...menu, disabled: true })) }),
    template: `<MenubarDemo v-bind="args" :menus="menus" />`,
  }),
});

export const Roles = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => ({
    components: { MenubarDemo },
    setup: () => ({ menus: demoMenus }),
    template: `<MenubarDemo :menus="menus" />`,
  }),
  async play({ canvas, userEvent }) {
    await expect(canvas.getByRole("menubar")).toBeInTheDocument();

    const file = canvas.getByRole("menuitem", { name: "File" });
    await expect(file).toHaveAttribute("aria-haspopup", "menu");
    await expect(file).toHaveAttribute("aria-expanded", "false");
    await expect(file).toHaveAttribute("tabindex", "0");
    await expect(canvas.getByRole("menuitem", { name: "Edit" })).toHaveAttribute("tabindex", "-1");

    await userEvent.click(file);
    await expect(file).toHaveAttribute("aria-expanded", "true");
    await expect(file).toHaveAttribute("aria-controls", canvas.getByRole("menu").id);
  },
});

export const Keyboard = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => ({
    components: { MenubarDemo },
    setup: () => ({ menus: demoMenus }),
    template: `<MenubarDemo :menus="menus" />`,
  }),
  async play({ canvas, userEvent }) {
    const file = canvas.getByRole("menuitem", { name: "File" });
    const edit = canvas.getByRole("menuitem", { name: "Edit" });
    const help = canvas.getByRole("menuitem", { name: "Help" });

    await userEvent.tab();
    await expect(file).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(edit).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(help).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(file).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(help).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(file).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("menuitem", { name: /New/u })).toHaveFocus();

    // Arrows move to the adjacent menu and focus its first item.
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("menuitem", { name: /Undo/u })).toHaveFocus();
    await expect(edit).toHaveAttribute("aria-expanded", "true");
    await expect(file).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("menuitem", { name: /New/u })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("menuitem", { name: "Documentation" })).toHaveFocus();

    // On a submenu trigger, `ArrowRight` opens the submenu instead.
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("menuitem", { name: "Getting Started" })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("menuitem", { name: "Documentation" })).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await expect(help).toHaveAttribute("aria-expanded", "false");
    await expect(help).toHaveFocus();
    await expect(help).toHaveAttribute("tabindex", "0");

    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("menuitem", { name: "Documentation" })).toHaveFocus();
  },
});

export const HoverSwitch = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => ({
    components: { MenubarDemo },
    setup: () => ({ menus: demoMenus }),
    template: `<MenubarDemo :menus="menus" />`,
  }),
  async play({ canvas, userEvent }) {
    const file = canvas.getByRole("menuitem", { name: "File" });
    const edit = canvas.getByRole("menuitem", { name: "Edit" });

    // Without an open menu, hovering doesn't open one.
    await userEvent.hover(edit);
    await expect(edit).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(file);
    await expect(file).toHaveAttribute("aria-expanded", "true");

    await userEvent.hover(edit);
    await waitFor(() => expect(edit).toHaveAttribute("aria-expanded", "true"));
    await expect(file).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.getByRole("menuitem", { name: /Undo/u })).toBeVisible();

    await userEvent.click(edit);
    await expect(edit).toHaveAttribute("aria-expanded", "false");
  },
});

const hiddenMenuOnSelect = fn();

export const HiddenMenu = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => {
    const menus: MenubarMenu[] = [
      { label: "File", items: [{ label: "Save", shortcut: "Control+S", onSelect: hiddenMenuOnSelect }] },
      {
        label: "Debug",
        hidden: true,
        items: [{ label: "Reload", shortcut: "Control+R", onSelect: hiddenMenuOnSelect }],
      },
    ];
    return {
      components: { MenubarDemo },
      setup: () => ({ menus }),
      template: `<MenubarDemo :menus="menus" />`,
    };
  },
  async play({ canvas, userEvent }) {
    hiddenMenuOnSelect.mockClear();

    await expect(canvas.queryByRole("menuitem", { name: "Debug" })).toBeNull();

    await userEvent.keyboard("{Control>}r{/Control}");
    await expect(hiddenMenuOnSelect).not.toHaveBeenCalled();

    await userEvent.keyboard("{Control>}s{/Control}");
    await expect(hiddenMenuOnSelect).toHaveBeenCalledOnce();
  },
});

const shortcutTriggeredOnSelect = fn();

export const ShortcutTriggered = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => {
    const menus: MenubarMenu[] = [
      {
        label: "Edit",
        items: [{ label: "Undo", shortcut: "Control+Z", onSelect: shortcutTriggeredOnSelect }],
      },
    ];
    return {
      components: { MenubarDemo },
      setup: () => ({ menus }),
      template: `<MenubarDemo :menus="menus" />`,
    };
  },
  async play({ userEvent }) {
    shortcutTriggeredOnSelect.mockClear();

    await userEvent.keyboard("{Control>}z{/Control}");
    await expect(shortcutTriggeredOnSelect).toHaveBeenCalled();
  },
});
