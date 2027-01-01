import { beforeAll } from "vitest";

// Wait for the Fixel font to finish loading so visual snapshots don't capture the fallback font.
beforeAll(() => document.fonts.ready);

beforeAll(() => {
  const style = document.createElement("style");
  style.innerHTML = `
    /* Freeze animations and transitions, and hide the blinking caret, to keep visual snapshots deterministic. */
    *, *::before, *::after {
      animation: none !important;
      transition: none !important;
      caret-color: transparent !important;
    }

    /* Shrink the captured area to the story content and add a small padding around it. */
    [data-vis-subject] {
      width: fit-content;
      padding: 1rem;
      background-color: var(--background-color-default);
    }
  `;

  document.head.append(style);
});
