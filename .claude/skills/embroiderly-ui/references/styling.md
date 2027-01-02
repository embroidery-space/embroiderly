# Styling

Components are styled with native CSS in a `<style module>` block inside the SFC.
There are no separate theme files.

## Tokens

- Use the semantic tokens from `packages/ui/src/styles/variables.css`.
  Don't use palette values (`--nord-*`, `--color-primary-500`) or literal colors.
- Add a missing token to `variables.css` instead of hardcoding a value.
- Light and dark come from `light-dark()` inside the tokens, so a component needs no separate dark styles.

## Class Names

- The CSS modules use `localsConvention: "camelCase"`.
  Write class names in kebab-case in the CSS, and access them in camelCase in the template (`.tabs-list` is `$style.tabsList`).
- Name the class exactly as the element's `data-slot` value, component name included (`data-slot="tabs-list"` is `.tabs-list`, and the root is `.tabs`).
- Variant classes are `<axis>-<value>` (`color-primary`, `size-md`).

## `data-slot`

- The root element's value is the component name in kebab-case alone.
- Every inner part is `<component-name>-<part>`, where `<part>` names that exact inner element.
- Never use generic values such as `base`, `root`, `container` or `wrapper`.
- The app targets slots in its CSS and tests.
  When you rename a slot, update every consumer: `grep -rn 'data-slot' app/src app/tests packages/ui/src`.

## State Styling

Style on ARIA attributes and native pseudo-classes.

Two kit-owned attributes cover the rest:

- `data-highlighted` - the keyboard or pointer highlight, which has no native equivalent.
- `data-slot`.

Don't add other state attributes.

## Animations

- CSS only.
  Enter animations use `@starting-style`.
  Exit animations use `transition` with `display`, `overlay` and `transition-behavior: allow-discrete`.
- Firefox can't animate `display`, so overlays close instantly there.
  Functionality must never depend on an animation.
- Keep animations direction-neutral: no transform origin that follows the side an overlay landed on.
- Reference a keyframe from `packages/ui/src/styles/keyframes.css` with `global(name)`, because CSS modules rename every other animation name.

## Positioning

- Position popups with CSS anchor positioning through `useAnchoredPopover`.
- Don't rely on `position-visibility`.
- Popovers and tooltips have no arrows: an arrow can't reliably flip with its popup.
