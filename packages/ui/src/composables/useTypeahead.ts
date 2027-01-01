import { onScopeDispose } from "vue";

const RESET_DELAY = 1000;

/**
 * Finds the next item whose text starts with the search string.
 *
 * The search starts at the current item and wraps around.
 * A search of one character, or of one character repeated, skips the current item, so that repeated presses cycle through the items that start with it.
 */
export function getNextTypeaheadMatch<T>(
  items: T[],
  search: string,
  current: T | undefined,
  getText: (item: T) => string,
): T | undefined {
  const isRepeated = search.length > 1 && [...search].every((char) => char === search[0]);
  const normalizedSearch = (isRepeated ? search[0]! : search).toLowerCase();

  const currentIndex = current === undefined ? -1 : items.indexOf(current);
  const start = Math.max(currentIndex, 0);
  let candidates = [...items.slice(start), ...items.slice(0, start)];
  if (normalizedSearch.length === 1) candidates = candidates.filter((item) => item !== current);

  const match = candidates.find((item) => getText(item).trim().toLowerCase().startsWith(normalizedSearch));
  return match === current ? undefined : match;
}

/** Keeps a typeahead search string that resets after a second without typing. */
export function useTypeahead() {
  let buffer = "";
  let timer: ReturnType<typeof setTimeout> | undefined;

  function reset() {
    clearTimeout(timer);
    buffer = "";
  }

  /** Whether the key is a printable character that should extend the search. */
  function isTypeaheadKey(event: KeyboardEvent) {
    return event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey;
  }

  /** Adds the key to the search and returns the next matching item. */
  function search<T>(key: string, items: T[], current: T | undefined, getText: (item: T) => string) {
    clearTimeout(timer);

    buffer += key;
    timer = setTimeout(reset, RESET_DELAY);

    return getNextTypeaheadMatch(items, buffer, current, getText);
  }

  onScopeDispose(reset);

  return { isTypeaheadKey, search, reset };
}
