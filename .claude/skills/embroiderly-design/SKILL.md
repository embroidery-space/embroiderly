---
name: embroiderly-design
description: Use whenever the user mentions the design file, pen.dev or Pencil, design tokens or variables, building or updating a UI Kit component in the design, or designing app screens.
user-invocable: false
---

## Files

- `design/embroiderly-ui.lib.pen` is the UI Kit library: variables, foundations and components.
  Other design files link to it.
- `design/embroiderly.pen` is the app design: screens, modals and so on.
  It uses the UI Kit library.

Check which document is open with `get_app_state` before editing, and pass that file's URI.

## The code leads

The design mirrors `packages/ui/`.
Read the code and copy it instead of designing from memory.

- Tokens come from `packages/ui/src/styles/`.
  Variable names are the CSS custom properties without the `--`, so `--color-primary-500` is `color-primary-500`.
- A component's look and its props come from its `.vue` file.
  Its group comes from the Storybook title (e.g., `Element/Button`).

If the CSS uses something pen.dev can't express, approximate it, keep the token the design uses, and tell the user what differs.

## Conventions

- Bind fills, strokes, radii, spacing and fonts to variables, not literal values.
  Light and dark come from the `mode` theme on the variables, so a component never needs a separate dark version.
- One page per component, named `<Group>/<ComponentName>`.
  Token documentation stays on `Foundations`.
  Create a component's page when you design that component.
- A component is a `variants` node whose axes are the static styling props (color, variant, size, shape).
  Leave out interaction states such as hover, focus, disabled and loading, because Storybook already shows them.
  Don't add overview or showcase frames for the same reason.
- Name the same part identically in every variant (`Label`, `Leading Icon`), so overrides on an instance survive a variant switch.
- Lay variants out in a grid: colors side by side, rows in hierarchy order, groups by size.
- Fonts live in `app/public/fonts/` and are linked by relative path.
  Don't add them through the app's Custom Fonts dialog, which copies the files.
