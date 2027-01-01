/** The number of pages shown on each side of the current page. */
const SIBLING_COUNT = 2;

function range(start: number, end: number): number[] {
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

/**
 * Computes the page buttons to render for a pagination control.
 *
 * The first and the last pages are always present, and the gaps between them and the current page become ellipses.
 */
export function getPageRange(currentPage: number, pageCount: number): Array<number | "ellipsis"> {
  // Two edge pages, two ellipses, the current page and its siblings.
  if (pageCount <= 2 * SIBLING_COUNT + 5) return range(1, pageCount);

  // An ellipsis must hide at least two pages, so the pages next to an edge are shown up to this count.
  const edgeCount = 2 * SIBLING_COUNT + 3;
  if (currentPage <= SIBLING_COUNT + 3) return [...range(1, edgeCount), "ellipsis", pageCount];
  if (currentPage >= pageCount - SIBLING_COUNT - 2) {
    return [1, "ellipsis", ...range(pageCount - edgeCount + 1, pageCount)];
  }

  return [1, "ellipsis", ...range(currentPage - SIBLING_COUNT, currentPage + SIBLING_COUNT), "ellipsis", pageCount];
}
