/**
 * Resolves when the CSS animations and transitions of the element itself finish or get cancelled, or immediately if there are none.
 *
 * Animations of its descendants don't count, because some of them, such as a spinner, never finish.
 */
export async function waitForAnimations(element: Element | null | undefined) {
  await Promise.allSettled(element?.getAnimations().map((animation) => animation.finished) ?? []);
}
