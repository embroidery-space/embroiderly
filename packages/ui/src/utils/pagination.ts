export type PageRangeItem = { type: "page"; value: number } | { type: "ellipsis" };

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
export function getPageRange(currentPage: number, pageCount: number): PageRangeItem[] {
  return getPageNumbers(currentPage, pageCount).map((item) =>
    item === "ellipsis" ? { type: "ellipsis" } : { type: "page", value: item },
  );
}

function getPageNumbers(currentPage: number, pageCount: number): Array<number | "ellipsis"> {
  const firstPage = 1;
  const lastPage = pageCount;

  const leftSibling = Math.max(currentPage - SIBLING_COUNT, firstPage);
  const rightSibling = Math.min(currentPage + SIBLING_COUNT, lastPage);

  // Two siblings, the current page, two edge pages and two ellipses. Capped by the page count for small totals.
  const totalSlots = Math.min(2 * SIBLING_COUNT + 5, pageCount);
  // One slot is taken by the ellipsis and one by the edge page on the opposite side.
  const itemCount = totalSlots - 2;

  const showLeftEllipsis =
    leftSibling > firstPage + 2 &&
    Math.abs(lastPage - itemCount - firstPage + 1) > 2 &&
    Math.abs(leftSibling - firstPage) > 2;

  const showRightEllipsis =
    rightSibling < lastPage - 2 && Math.abs(lastPage - itemCount) > 2 && Math.abs(lastPage - rightSibling) > 2;

  if (!showLeftEllipsis && showRightEllipsis) return [...range(firstPage, itemCount), "ellipsis", lastPage];
  if (showLeftEllipsis && !showRightEllipsis) {
    return [firstPage, "ellipsis", ...range(lastPage - itemCount + 1, lastPage)];
  }
  if (showLeftEllipsis && showRightEllipsis) {
    return [firstPage, "ellipsis", ...range(leftSibling, rightSibling), "ellipsis", lastPage];
  }
  return range(firstPage, lastPage);
}
