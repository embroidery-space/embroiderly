import type { InjectionKey, Ref } from "vue";

import type { PanelBounds, PanelSize } from "../utils/splitter.ts";

/** A panel size in px (`number`) or rem. */
export type SplitterSize = number | `${number}rem`;

/** The state that `SplitterPanel` shares with the handles next to it. */
export interface SplitterPanelContext {
  id: string;
  label: Readonly<Ref<string | undefined>>;

  fill: Readonly<Ref<boolean>>;
  collapsed: Ref<boolean>;
  /** The rendered size, in px. */
  size: Readonly<Ref<number>>;
  bounds: Readonly<Ref<PanelBounds>>;

  /** Sets the share of the free space that a `fill` panel takes. */
  setShare: (share: number) => void;
  /** Applies a size chosen by the user. */
  resize: (size: PanelSize) => void;
}

/** The mounted panels of a `Splitter` by their elements, so that a handle finds the panels among its siblings. */
export const splitterPanelsKey: InjectionKey<Map<Element, SplitterPanelContext>> = Symbol("embroiderly-ui.splitter");
