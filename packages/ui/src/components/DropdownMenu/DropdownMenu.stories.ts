import { expect, fn, waitFor } from "storybook/test";
import { computed, ref } from "vue";

import preview from "~storybook/preview.ts";

import DropdownMenu from "./DropdownMenu.vue";
import type { DropdownMenuItem } from "./DropdownMenu.vue";
import DropdownMenuDemo from "./stories/DropdownMenuDemo.vue";
import DropdownMenuOpen from "./stories/DropdownMenuOpen.vue";

const COMPONENT_DOCS = `
Follows the [WAI-ARIA menu button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/).
The menu is a popover element: submenus are nested popovers and an outside click or \`Esc\` closes it.
The first item gets focus only when the menu is opened from the keyboard.

| Key                               | Action                                                              |
| --------------------------------- | ------------------------------------------------------------------- |
| \`Enter\`/\`Space\`/\`ArrowDown\` | On the trigger, opens the menu and focuses the first item           |
| \`ArrowDown\`/\`ArrowUp\`         | Moves focus to the next/previous item, wrapping around              |
| \`Home\`/\`End\`                  | Moves focus to the first/last item                                  |
| Printable characters              | Moves focus to the next item whose label starts with the typed text |
| \`Enter\`/\`Space\`               | Selects the focused item, or opens its submenu                      |
| \`ArrowRight\`                    | Opens the submenu of the focused item and focuses its first item    |
| \`ArrowLeft\`                     | Closes the submenu and focuses its parent item                      |
| \`Esc\`                           | Closes the menu and focuses the trigger                             |
`;

function demoItems(showGrid: { value: boolean }, showRulers: { value: boolean }): DropdownMenuItem[][] {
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
      { type: "separator" },
      { icon: "loader-circle", label: "Loading", loading: true },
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

function renderDemoItems(component: typeof DropdownMenuDemo) {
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

const meta = preview.meta({
  title: "Overlay/DropdownMenu",
  component: DropdownMenu,
  parameters: {
    docs: {
      description: {
        component: COMPONENT_DOCS,
      },
    },
  },
});

export const Demo = meta.story({
  render: renderDemoItems(DropdownMenuDemo),
});

export const Open = meta.story({
  tags: ["!autodocs"],
  args: { open: true },
  render: renderDemoItems(DropdownMenuOpen),
  async play({ canvas }) {
    await expect(canvas.getByRole("menu")).toBeVisible();
    await expect(canvas.getByRole("menuitem", { name: /Cut/u })).toBeVisible();
  },
});

export const Roles = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: renderDemoItems(DropdownMenuDemo),
  async play({ canvas, userEvent }) {
    const trigger = canvas.getByRole("button", { name: "Open menu" });
    await expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(trigger);
    const menu = canvas.getByRole("menu");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(trigger).toHaveAttribute("aria-controls", menu.id);

    await expect(canvas.getByRole("menuitem", { name: /Paste/u })).toHaveAttribute("aria-disabled", "true");
    await expect(canvas.getByRole("menuitemcheckbox", { name: "Show Grid" })).toHaveAttribute("aria-checked", "true");
    await expect(canvas.getByRole("menuitemcheckbox", { name: "Show Rulers" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    await expect(canvas.getByRole("menuitem", { name: "More Tools" })).toHaveAttribute("aria-haspopup", "menu");
    await expect(canvas.getByRole("menuitem", { name: "External Site" })).toHaveAttribute(
      "href",
      "https://example.com",
    );
  },
});

export const PointerOpen = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: renderDemoItems(DropdownMenuDemo),
  async play({ canvas, userEvent }) {
    const trigger = canvas.getByRole("button", { name: "Open menu" });
    await userEvent.click(trigger);

    const menu = canvas.getByRole("menu");
    await expect(menu).toBeVisible();
    await expect(menu).toHaveFocus();

    await userEvent.click(trigger);
    await expect(menu).not.toBeVisible();
  },
});

export const Keyboard = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: renderDemoItems(DropdownMenuDemo),
  async play({ canvas, userEvent }) {
    const trigger = canvas.getByRole("button", { name: "Open menu" });

    await userEvent.tab();
    await expect(trigger).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    const menu = canvas.getByRole("menu");
    await expect(menu).toBeVisible();
    await expect(canvas.getByRole("menuitem", { name: /Cut/u })).toHaveFocus();
    await expect(canvas.getByRole("menuitem", { name: /Cut/u })).toHaveAttribute("data-highlighted");

    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("menuitem", { name: /Copy/u })).toHaveFocus();

    // The disabled item is skipped.
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("menuitemcheckbox", { name: "Show Grid" })).toHaveFocus();

    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("menuitem", { name: "External Site" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("menuitem", { name: /Cut/u })).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(canvas.getByRole("menuitem", { name: "External Site" })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(canvas.getByRole("menuitem", { name: /Cut/u })).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await expect(menu).not.toBeVisible();
    await expect(trigger).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("menuitem", { name: /Cut/u })).toHaveFocus();
    await userEvent.keyboard("{Escape}");

    await userEvent.keyboard(" ");
    await expect(canvas.getByRole("menuitem", { name: /Cut/u })).toHaveFocus();
  },
});

export const Typeahead = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: renderDemoItems(DropdownMenuDemo),
  async play({ canvas, userEvent }) {
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");

    await userEvent.keyboard("s");
    await expect(canvas.getByRole("menuitemcheckbox", { name: "Show Grid" })).toHaveFocus();
    await userEvent.keyboard("s");
    await expect(canvas.getByRole("menuitemcheckbox", { name: "Show Rulers" })).toHaveFocus();

    await new Promise((resolve) => {
      setTimeout(resolve, 1100);
    });
    await userEvent.keyboard("ext");
    await expect(canvas.getByRole("menuitem", { name: "External Site" })).toHaveFocus();
  },
});

const itemOnSelect = fn();

export const Select = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => {
    const checked = ref(false);
    const items = computed<DropdownMenuItem[]>(() => [
      { label: "Rename", onSelect: itemOnSelect },
      {
        type: "checkbox",
        label: "Pinned",
        checked: checked.value,
        onSelect(event: Event) {
          event.preventDefault();
          checked.value = !checked.value;
        },
      },
      { label: "Delete", disabled: true, onSelect: itemOnSelect },
    ]);
    return {
      components: { DropdownMenuDemo },
      setup: () => ({ items }),
      template: `<DropdownMenuDemo :items="items" />`,
    };
  },
  async play({ canvas, userEvent }) {
    itemOnSelect.mockClear();

    const trigger = canvas.getByRole("button", { name: "Open menu" });
    await userEvent.click(trigger);
    const menu = canvas.getByRole("menu");

    const pinned = canvas.getByRole("menuitemcheckbox", { name: "Pinned" });
    await userEvent.click(pinned);
    await expect(pinned).toHaveAttribute("aria-checked", "true");
    await expect(menu).toBeVisible();

    await userEvent.click(canvas.getByRole("menuitem", { name: "Delete" }));
    await expect(itemOnSelect).not.toHaveBeenCalled();
    await expect(menu).toBeVisible();

    await userEvent.keyboard("{Home}");
    await userEvent.keyboard("{Enter}");
    await expect(itemOnSelect).toHaveBeenCalledOnce();
    await expect(menu).not.toBeVisible();
    await expect(trigger).toHaveFocus();
  },
});

export const Submenu = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: renderDemoItems(DropdownMenuDemo),
  async play({ canvas, userEvent }) {
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    const menu = canvas.getByRole("menu");

    await userEvent.keyboard("m");
    const subTrigger = canvas.getByRole("menuitem", { name: "More Tools" });
    await expect(subTrigger).toHaveFocus();
    await expect(subTrigger).toHaveAttribute("aria-expanded", "false");

    await userEvent.keyboard("{ArrowRight}");
    await expect(subTrigger).toHaveAttribute("aria-expanded", "true");
    const submenu = document.querySelector<HTMLElement>(`#${CSS.escape(subTrigger.getAttribute("aria-controls")!)}`)!;
    await expect(submenu).toBeVisible();
    await expect(canvas.getByRole("menuitem", { name: /Undo/u })).toHaveFocus();
    await expect(menu).toBeVisible();

    await userEvent.keyboard("{ArrowLeft}");
    await expect(submenu).not.toBeVisible();
    await expect(subTrigger).toHaveFocus();
    await expect(menu).toBeVisible();

    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("menuitem", { name: /Undo/u })).toHaveFocus();

    // `Esc` closes the whole menu, not only the submenu.
    await userEvent.keyboard("{Escape}");
    await expect(menu).not.toBeVisible();
    await expect(canvas.getByRole("button", { name: "Open menu" })).toHaveFocus();
  },
});

export const SubmenuHover = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: renderDemoItems(DropdownMenuDemo),
  async play({ canvas, userEvent }) {
    await userEvent.click(canvas.getByRole("button", { name: "Open menu" }));

    const subTrigger = canvas.getByRole("menuitem", { name: "More Tools" });
    await userEvent.hover(subTrigger);
    await waitFor(() => expect(subTrigger).toHaveAttribute("aria-expanded", "true"));
    const submenu = document.querySelector<HTMLElement>(`#${CSS.escape(subTrigger.getAttribute("aria-controls")!)}`)!;
    await expect(submenu).toBeVisible();

    // Reaching the submenu cancels the switch to another item.
    await userEvent.hover(canvas.getByRole("menuitem", { name: "Internal Page" }));
    await userEvent.hover(canvas.getByRole("menuitem", { name: /Undo/u }));
    await new Promise((resolve) => {
      setTimeout(resolve, 400);
    });
    await expect(submenu).toBeVisible();

    await userEvent.hover(canvas.getByRole("menuitem", { name: "Internal Page" }));
    await waitFor(() => expect(submenu).not.toBeVisible());
  },
});

export const SubmenuSelect = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => {
    const grid = ref(false);
    const rulers = ref(false);
    const items = computed<DropdownMenuItem[]>(() => [
      {
        label: "View",
        children: [grid, rulers].map((model, index) => ({
          type: "checkbox",
          label: ["Grid", "Rulers"][index]!,
          checked: model.value,
          onSelect(event: Event) {
            event.preventDefault();
            model.value = !model.value;
          },
        })),
      },
    ]);
    return {
      components: { DropdownMenuDemo },
      setup: () => ({ items }),
      template: `<DropdownMenuDemo :items="items" />`,
    };
  },
  async play({ canvas, userEvent }) {
    await userEvent.tab();
    await userEvent.keyboard("{Enter}{ArrowRight}");

    const grid = canvas.getByRole("menuitemcheckbox", { name: "Grid" });
    await expect(grid).toHaveFocus();

    // The submenu stays open and keeps the highlight, although the change recreates all items.
    await userEvent.keyboard("{Enter}");
    await expect(grid).toHaveAttribute("aria-checked", "true");
    await expect(grid).toBeVisible();

    await userEvent.keyboard("{ArrowDown}");
    const rulers = canvas.getByRole("menuitemcheckbox", { name: "Rulers" });
    await expect(rulers).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(rulers).toHaveAttribute("aria-checked", "true");
    await expect(rulers).toBeVisible();
  },
});

const shortcutTriggeredOnSelect = fn();

export const ShortcutTriggered = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => {
    const items: DropdownMenuItem[][] = [
      [
        { label: "Undo", shortcut: "Control+Z", onSelect: shortcutTriggeredOnSelect },
        { label: "Go to Definition", shortcut: "G-D", onSelect: shortcutTriggeredOnSelect },
        { label: "No Shortcut" },
        {
          label: "Edit",
          children: [{ label: "Redo", shortcut: "Control+Shift+Z", onSelect: shortcutTriggeredOnSelect }],
        },
      ],
    ];
    return {
      components: { DropdownMenuDemo },
      setup: () => ({ items }),
      template: `<DropdownMenuDemo :items="items" />`,
    };
  },
  async play({ userEvent }) {
    shortcutTriggeredOnSelect.mockClear();

    await userEvent.keyboard("{Control>}z{/Control}");
    await expect(shortcutTriggeredOnSelect).toHaveBeenCalledTimes(1);

    await userEvent.keyboard("gd");
    await expect(shortcutTriggeredOnSelect).toHaveBeenCalledTimes(2);

    await userEvent.keyboard("{Control>}{Shift>}z{/Shift}{/Control}");
    await expect(shortcutTriggeredOnSelect).toHaveBeenCalledTimes(3);

    await userEvent.keyboard("x");
    await expect(shortcutTriggeredOnSelect).toHaveBeenCalledTimes(3);
  },
});

export const DisabledShortcutIgnored = meta.story({
  tags: ["!autodocs", "!snapshot"],
  render: () => {
    const items: DropdownMenuItem[] = [{ label: "Undo", shortcut: "Control+Z", onSelect: shortcutTriggeredOnSelect }];
    return {
      components: { DropdownMenuDemo },
      setup: () => ({ items }),
      template: `<DropdownMenuDemo :items="items" disabled />`,
    };
  },
  async play({ userEvent }) {
    shortcutTriggeredOnSelect.mockClear();

    await userEvent.keyboard("{Control>}z{/Control}");
    await expect(shortcutTriggeredOnSelect).not.toHaveBeenCalled();
  },
});
