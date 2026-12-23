import { ref, toValue } from "vue";
import type { MaybeRefOrGetter } from "vue";

import { getListNavigationTarget, isListNavigationKey } from "../utils/list-navigation.ts";
import type { ListOrientation } from "../utils/list-navigation.ts";

export interface RovingFocusOptions {
  /** The focusable items, in DOM order. */
  items: MaybeRefOrGetter<HTMLElement[]>;
  orientation?: MaybeRefOrGetter<ListOrientation | undefined>;
  loop?: boolean;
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

  /** Moves focus for a navigation key on an item, and returns the newly focused item. */
  function onKeydown(event: KeyboardEvent) {
    // Modified keys belong to the browser and to app shortcuts.
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return undefined;

    const orientation = toValue(options.orientation) ?? "horizontal";
    if (!isListNavigationKey(event.key, orientation)) return undefined;

    const items = toValue(options.items);
    if (!items.includes(event.target as HTMLElement)) return undefined;

    const target = getListNavigationTarget(
      event.key,
      items.filter((item) => !item.matches(":disabled, [aria-disabled='true']")),
      event.target as HTMLElement,
      { orientation, loop: options.loop ?? true },
    );
    if (!target) return undefined;

    event.preventDefault();
    focus(target);

    return target;
  }

  function focus(item: HTMLElement) {
    const index = toValue(options.items).indexOf(item);
    if (index === -1) return;

    current.value = index;

    item.focus();
  }

  return { current, getTabindex, focus, onFocusin, onKeydown };
}
