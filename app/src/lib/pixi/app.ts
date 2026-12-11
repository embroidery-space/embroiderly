import { initDevtools } from "@pixi/devtools";
import { debounce } from "es-toolkit";
import { Application } from "pixi.js";
import type { ApplicationOptions } from "pixi.js";

import { Pattern } from "~/lib/pattern/";
import { ToolEvent } from "~/lib/types/";
import type {
  RenderOptions,
  TextureManagerOptions,
  ToolEventDetail,
  TransformEventDetail,
  ViewportOptions,
  ZoomState,
} from "~/lib/types/";

import { PatternView } from "./components/";
import { TextureManager } from "./texture-manager.ts";
import { PatternViewport } from "./viewport.ts";

/** Options for the pattern application. */
export interface PatternApplicationOptions {
  /** Options for the Pixi.js renderer. */
  render?: RenderOptions;
  /** Options for the custom viewport. */
  viewport?: ViewportOptions;
  /** Options for the texture manager. */
  textureManager?: TextureManagerOptions;
}

const DEFAULT_INIT_OPTIONS: Partial<ApplicationOptions> = {
  eventFeatures: {
    // We handle wheel events ourselves so we disable Pixi.js wheel events for performance.
    wheel: false,
  },
  antialias: true,
  backgroundAlpha: 0,
  preference: "webgl",
  resolution: window.devicePixelRatio,
};

/** Returns the closest ancestor of an element that has a layout box. */
function getLayoutParent(element: HTMLElement) {
  let parent = element.parentElement;

  // An element with `display: contents` has no box, so its size is always 0 and it can't be measured.
  while (parent && getComputedStyle(parent).display === "contents") parent = parent.parentElement;

  return parent;
}

export class PatternApplication extends EventTarget {
  initialized = false;

  #pixi = new Application();
  #viewport = new PatternViewport();
  #resizeObserver?: ResizeObserver;

  #textureManager: TextureManager;

  #pattern?: PatternView;

  constructor() {
    super();

    this.#viewport.on(ToolEvent.ToolMainAction, this.#handleToolMainAction, this);
    this.#viewport.on(ToolEvent.ToolAntiAction, this.#handleToolAntiAction, this);
    this.#viewport.on(ToolEvent.ToolRelease, this.#handleToolRelease, this);
    this.#viewport.on(ToolEvent.Transform, this.#handleTransform, this);
  }

  /**
   * Initializes the pattern application.
   * @param canvas The canvas element to use for rendering.
   * @param options The options to use for initializing the application.
   */
  async init(canvas: HTMLCanvasElement, options?: PatternApplicationOptions) {
    const wrapper = getLayoutParent(canvas);
    if (!wrapper) throw new Error("The canvas element must be mounted in the DOM");

    const { width, height } = wrapper.getBoundingClientRect();

    await this.#pixi.init({
      ...DEFAULT_INIT_OPTIONS,
      ...options?.render,
      canvas,
      width,
      height,
    });

    this.#viewport.init(this.#pixi.renderer.events.domElement, options?.viewport);
    this.#pixi.stage = this.#viewport;

    this.#textureManager = new TextureManager(this.#pixi.renderer, options?.textureManager);

    // Track wrapper size as the source of truth for the canvas size.
    // Covers both window resize and splitter drag---anything that resizes the wrapper.
    // The buffer resize is debounced to avoid flicker during slow dragging.
    const resize = debounce((width: number, height: number) => {
      this.#pixi.renderer.resize(width, height);
      this.#viewport.resizeScreen(width, height);
    }, 100);
    this.#resizeObserver = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { inlineSize, blockSize } = entry.contentBoxSize[0]!;
      resize(inlineSize, blockSize);
    });
    this.#resizeObserver.observe(wrapper);

    // Init devtools last, so it has access to the fully initialized application.
    if (import.meta.env.DEV) initDevtools({ app: this.#pixi });

    this.initialized = true;
  }

  /** Destroys the pattern canvas. */
  destroy() {
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = undefined;

    this.#viewport.off(ToolEvent.ToolMainAction, this.#handleToolMainAction, this);
    this.#viewport.off(ToolEvent.ToolAntiAction, this.#handleToolAntiAction, this);
    this.#viewport.off(ToolEvent.ToolRelease, this.#handleToolRelease, this);
    this.#viewport.off(ToolEvent.Transform, this.#handleTransform, this);

    this.#textureManager?.destroy();
    this.#pixi.destroy(undefined, true);
  }

  #handleToolMainAction(detail: ToolEventDetail) {
    this.dispatchEvent(new CustomEvent(ToolEvent.ToolMainAction, { detail }));
  }
  #handleToolAntiAction(detail: ToolEventDetail) {
    this.dispatchEvent(new CustomEvent(ToolEvent.ToolAntiAction, { detail }));
  }
  #handleToolRelease(detail: ToolEventDetail) {
    this.dispatchEvent(new CustomEvent(ToolEvent.ToolRelease, { detail }));
  }
  #handleTransform(detail: TransformEventDetail) {
    this.dispatchEvent(new CustomEvent(ToolEvent.Transform, { detail }));
  }

  /** The current pattern view. */
  get view() {
    return this.#pattern;
  }

  /**
   * Sets the pattern to display in the viewport.
   * @param pattern The pattern to display.
   * @returns The created pattern view.
   */
  setView(pattern: Pattern) {
    if (!this.initialized) throw new Error("The PatternApplicaiton must be initialized first");

    for (const child of this.#viewport.removeChildren()) child.destroy({ children: true });
    this.#pattern = this.#viewport.addChild(new PatternView(pattern, this.#textureManager));

    this.#viewport.resizePattern(this.#pattern.width, this.#pattern.height);
    this.#viewport.fit();

    return this.#pattern;
  }

  /**
   * Sets the zoom level of the viewport.
   * @param zoom The zoom level to set.
   */
  setZoom(zoom: ZoomState) {
    this.#viewport.setZoom(zoom);
  }
}
