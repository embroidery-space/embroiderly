import { computed, onScopeDispose, ref, toValue, useId, watch } from "vue";
import type { MaybeRefOrGetter, Ref, StyleValue } from "vue";

import { waitForAnimations } from "../utils/animation.ts";

export type PopoverSide = "top" | "right" | "bottom" | "left";
export type PopoverAlign = "start" | "center" | "end";

export interface PopoverPlacement {
  /** The side of the anchor to place the popover on. */
  side?: PopoverSide;
  /** The alignment of the popover against the anchor. */
  align?: PopoverAlign;
  /** The distance in pixels from the anchor. */
  sideOffset?: number;
  /** The offset from the `start` or `end` alignment, in pixels or rem. */
  alignOffset?: number | `${number}rem`;
}

export interface AnchoredPopoverOptions {
  /** The element the popover is positioned against. */
  anchor: MaybeRefOrGetter<HTMLElement | null | undefined>;
  /**
   * The element that opens the popover.
   * It makes popovers opened from inside another popover nest in it.
   * Defaults to the anchor.
   */
  invoker?: MaybeRefOrGetter<HTMLElement | null | undefined>;
  /**
   * The element that gets focus when the popover closes while focus is inside it.
   * Defaults to the element that had focus when the popover opened.
   */
  returnFocus?: MaybeRefOrGetter<HTMLElement | null | undefined>;
  /** The popover element. */
  content: Readonly<Ref<HTMLElement | null | undefined>>;
  /** The open state, kept in sync with the popover's own state. */
  open: Ref<boolean>;
  /** @default "auto" */
  mode?: "auto" | "manual";
  placement?: MaybeRefOrGetter<PopoverPlacement>;
  /** Called right after the popover is shown. */
  onShow?: () => void;
}

const POSITION_AREAS: Record<PopoverSide, Record<PopoverAlign, string>> = {
  top: { start: "top span-right", center: "top", end: "top span-left" },
  bottom: { start: "bottom span-right", center: "bottom", end: "bottom span-left" },
  left: { start: "left span-bottom", center: "left", end: "left span-top" },
  right: { start: "right span-bottom", center: "right", end: "right span-top" },
};

const SIDE_MARGINS: Record<PopoverSide, string> = {
  top: "margin-bottom",
  bottom: "margin-top",
  left: "margin-right",
  right: "margin-left",
};

const ALIGN_MARGINS: Record<PopoverSide, Record<"start" | "end", string>> = {
  top: { start: "margin-left", end: "margin-right" },
  bottom: { start: "margin-left", end: "margin-right" },
  left: { start: "margin-top", end: "margin-bottom" },
  right: { start: "margin-top", end: "margin-bottom" },
};

/**
 * Shows an element with the `popover` attribute in the top layer and positions it next to an anchor with CSS anchor positioning.
 *
 * Render the content only while `rendered` is `true`, so that a closed popover adds nothing to the page.
 *
 * The offsets are margins, so the `flip-block` and `flip-inline` fallbacks mirror them together with the position.
 */
export function useAnchoredPopover(options: AnchoredPopoverOptions) {
  const anchorName = `--anchor-${useId()}`;

  const contentAttrs = computed(() => {
    const { side = "bottom", align = "center", sideOffset = 0, alignOffset = 0 } = toValue(options.placement) ?? {};

    const style: Record<string, string> = {
      "position-anchor": anchorName,
      "position-area": POSITION_AREAS[side][align],
      "position-try-fallbacks": "flip-block, flip-inline, flip-block flip-inline",
      inset: "auto",
      margin: "0",
      [SIDE_MARGINS[side]]: `${sideOffset}px`,
    };
    if (align !== "center")
      style[ALIGN_MARGINS[side][align]] = typeof alignOffset === "number" ? `${alignOffset}px` : alignOffset;

    return { popover: options.mode ?? "auto", style: style as StyleValue };
  });

  // Several popovers can share an anchor, such as a tooltip and a menu on one button, so `anchor-name` is a list.
  function setAnchorName(element: HTMLElement | null | undefined, present: boolean) {
    if (!element) return;

    const names = element.style.getPropertyValue("anchor-name").split(",");
    const others = names.map((name) => name.trim()).filter((name) => name && name !== anchorName);
    const next = present ? [...others, anchorName] : others;

    if (next.length) element.style.setProperty("anchor-name", next.join(", "));
    else element.style.removeProperty("anchor-name");
  }

  watch(
    () => toValue(options.anchor),
    (anchor, previous) => {
      setAnchorName(previous, false);
      setAnchorName(anchor, true);
    },
    { immediate: true, flush: "post" },
  );

  // The content stays rendered until the exit transition ends.
  const rendered = ref(options.open.value);
  watch(options.open, (isOpen) => {
    if (isOpen) rendered.value = true;
  });

  let focusedBeforeShow: HTMLElement | null = null;
  // Vue can flush between the listeners of a real click, so the watcher below can run while the browser is still hiding the popover.
  // A second `hidePopover()` call then takes the popover out of the top layer before its exit transition.
  let isHiding = false;

  watch(
    [options.open, options.content],
    ([open, content]) => {
      if (!content?.isConnected) return;

      // An element with `popovertarget` shows the popover before `open` changes.
      const shown = content.matches(":popover-open");
      if (open) {
        if (!shown) {
          focusedBeforeShow = document.activeElement instanceof HTMLElement ? document.activeElement : null;

          content.showPopover({ source: toValue(options.invoker) ?? toValue(options.anchor) ?? undefined });
        }
        options.onShow?.();
      } else if (shown && !isHiding) {
        content.hidePopover();
      }
    },
    { flush: "post", immediate: true },
  );

  function handleBeforeToggle(event: Event) {
    isHiding = (event as ToggleEvent).newState === "closed";

    if (!isHiding) {
      // The content is rendered before the popover shows, so that the popover is positioned with its final size.
      rendered.value = true;
      // The anchor may re-render with a new inline style, which drops `anchor-name`.
      setAnchorName(toValue(options.anchor), true);
      return;
    }
    options.open.value = false;

    const content = options.content.value;
    if (!content?.contains(document.activeElement)) return;

    // Move focus before the popover hides, so the browser doesn't restore it to the element that opened a parent popover.
    const target = toValue(options.returnFocus) ?? focusedBeforeShow;
    focusedBeforeShow = null;
    target?.focus({ preventScroll: true });
  }

  // `open` becomes `true` only after the popover is shown, because a flush during `beforetoggle` would call `showPopover()` again.
  async function handleToggle(event: Event) {
    isHiding = false;

    if ((event as ToggleEvent).newState === "open") {
      options.open.value = true;
      return;
    }

    await waitForAnimations(options.content.value);
    if (!options.open.value) rendered.value = false;
  }

  watch(
    options.content,
    (content, _previous, onCleanup) => {
      if (!content) return;
      content.addEventListener("beforetoggle", handleBeforeToggle);
      content.addEventListener("toggle", handleToggle);
      onCleanup(() => {
        content.removeEventListener("beforetoggle", handleBeforeToggle);
        content.removeEventListener("toggle", handleToggle);
      });
    },
    { immediate: true },
  );

  onScopeDispose(() => setAnchorName(toValue(options.anchor), false));

  return { contentAttrs, rendered };
}
