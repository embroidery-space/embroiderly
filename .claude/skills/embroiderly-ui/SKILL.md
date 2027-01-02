---
name: embroiderly-ui
description: Use this skill when you need to create or update UI Kit components, their styles, composables, stories, or tests, or when you review such a change.
user-invocable: false
---

The UI Kit lives in `packages/ui/`.
For its overview and design principles, read `packages/ui/README.md`.

## Principles

- One SFC per component: no compound parts, no prop/emit forwarding chains.
- Native first: prefer native elements and CSS over JS.
  Check a platform feature against [Baseline](https://web-platform-dx.github.io/baseline/) before using it.
- The kit owns its types, and its API covers only what the app uses.
- Every component follows the WAI-ARIA pattern for its role, and stories test its keyboard behavior.
- Not supported: RTL, SSR, virtualization, native form submission, touch-specific gestures.

## Reference Files

- `./references/component-structure.md` - Load when you create or change a component or composable.
- `./references/styling.md` - Load when you style a component or change a `data-slot`.
- `./references/testing.md` - Load when you write stories, `play` functions, or unit tests.

## Related Skills

- `embroiderly-design` - when the change must also land in the design file.
- `embroiderly-verify` - run after finishing the change.
