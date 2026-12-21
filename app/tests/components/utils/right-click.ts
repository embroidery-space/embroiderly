import type { Locator } from "vitest/browser";

/**
 * Requests a context menu on the element by dispatching `contextmenu` at its center.
 *
 * `userEvent.click(element, { button: "right" })` makes Firefox under WebDriver light-dismiss a menu popover on the same press that opens it, which a real right-click doesn't do.
 *
 * @example
 * rightClick(screen.getByRole("listbox"));
 */
export function rightClick(locator: Locator) {
  const element = locator.element();
  const { left, top, width, height } = element.getBoundingClientRect();

  element.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      button: 2,
      clientX: left + width / 2,
      clientY: top + height / 2,
    }),
  );
}
