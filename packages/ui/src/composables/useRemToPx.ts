import { createSharedComposable, useMutationObserver } from "@vueuse/core";
import { ref } from "vue";

const DEFAULT_FONT_SIZE = 16;

function getRootFontSize() {
  const { fontSize } = getComputedStyle(document.documentElement);
  return Number(fontSize.slice(0, -"px".length)) || DEFAULT_FONT_SIZE;
}

/** A shared composable that provides a utility to convert rem values to pixels by tracking the root font size. */
export const useRemToPx = createSharedComposable(() => {
  const rootFontSize = ref(getRootFontSize());

  useMutationObserver(document.documentElement, () => (rootFontSize.value = getRootFontSize()), {
    attributes: true,
    attributeFilter: ["style", "class"],
  });

  function remToPx(rem: number) {
    return rem * rootFontSize.value;
  }

  return { rootFontSize, remToPx };
});
