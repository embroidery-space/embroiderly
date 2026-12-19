import { createSharedComposable, useMutationObserver } from "@vueuse/core";
import { ref } from "vue";

const DEFAULT_FONT_SIZE = 16;

/** A shared composable that provides a utility to convert rem values to pixels by tracking the root font size. */
export const useRemToPx = createSharedComposable(() => {
  const rootFontSize = ref(DEFAULT_FONT_SIZE);

  useMutationObserver(
    document.documentElement,
    () => {
      const style = getComputedStyle(document.documentElement);
      rootFontSize.value = Number(style.fontSize) || DEFAULT_FONT_SIZE;
    },
    { attributes: true, attributeFilter: ["style", "class"] },
  );

  function remToPx(rem: number) {
    return rem * rootFontSize.value;
  }

  return { rootFontSize, remToPx };
});
