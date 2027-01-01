import { ref, toValue } from "vue";
import type { MaybeRefOrGetter } from "vue";

import { getListNavigationTarget, isListNavigationKey } from "../utils/list-navigation.ts";
import type { ListOrientation } from "../utils/list-navigation.ts";

export interface RovingFocusOptions {
  /** The focusable items, in DOM order. */
  items: MaybeRefOrGetter<HTMLElement[]>;
  orientation?: MaybeRefOrGetter<ListOrientation | undefined>;
}

/**
 * Keeps a single tab stop in a group of items and moves focus between them with the arrow keys, `Home` and `End`.
 *
 * Bind `getTabindex(index)` on every item, and call `onFocusin` and `onKeydown` from the group.
 */
export function useRovingFocus(options: RovingFocusOptions) {
  const current = ref(0);

  function getTabindex(index: number) {
    return index === current.value ? 0 : -1;
  }

  function onFocusin(event: FocusEvent) {
    const index = toValue(options.items).indexOf(event.target as HTMLElement);
    if (index !== -1) current.value = index;
  }

  /** Moves focus for a navigation key on an item. */
  function onKeydown(event: KeyboardEvent) {
    // Modified keys belong to the browser and to app shortcuts.
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    const orientation = toValue(options.orientation) ?? "horizontal";
    if (!isListNavigationKey(event.key, orientation)) return;

    const items = toValue(options.items);
    if (!items.includes(event.target as HTMLElement)) return;

    const target = getListNavigationTarget(
      event.key,
      items.filter((item) => !item.matches(":disabled, [aria-disabled='true']")),
      event.target as HTMLElement,
      { orientation },
    );
    if (!target) return;

    event.preventDefault();

    current.value = items.indexOf(target);
    target.focus();
  }

  return { current, getTabindex, onFocusin, onKeydown };
}
