# Testing

A story is the test.
`ComponentName.stories.ts` is the only test file a component gets: visual stories produce snapshot baselines, and behavior stories assert behavior with a `play` function.
There are no `ComponentName.spec.ts` files.

Composables and utils are the exception.
They get plain Vitest specs with no story: `*.spec.ts` in `packages/ui/src/composables/`, `*.test.ts` in `packages/ui/src/utils/`.

Kit tests run in Chrome and Firefox.
There is no WebKit project.

## Story Files

- Use CSF factories.
  Follow `packages/ui/src/components/Separator/Separator.stories.ts`.
- Import `preview` from `~storybook/preview.ts` and create the meta with `preview.meta({ title, component })`.
  Declare each story with `meta.story({ … })` as a named export.
  Don't use a default export, `satisfies Meta<…>` or `StoryObj`.
- To reuse another story's `args` or `render`, take them from its `input`: `args: { ...Demo.input.args, open: true }`, `render: Demo.input.render`.
  Don't use `Demo.extend({ … })`: it loses the `!snapshot` tag, so a behavior story takes a snapshot and fails without a baseline.
- `~storybook/*` is the alias for `packages/ui/.storybook/`.
- The group prefix of `title` must be one of the groups sorted in `packages/ui/.storybook/preview.ts`.

## Visual Stories

- `Demo` is the playground: one instance, with `args` listing every public prop with its default value.
  Never loop a hardcoded array in `Demo`.
- Add one story per variant group (`States`, `Sizes`, `ColorsAndVariants`), and put the loop in a `stories/ComponentNameGroup.vue` SFC.
- Use a story-only wrapper `stories/ComponentNameDemo.vue` for `Demo` only when the component needs context around it (a sized container, a `FormField`).
- A component with a meaningful open state gets an `Open` story, and `Demo` stays closed.

## Behavior Stories

- One story per kept behavior, with a `play` function and `tags: ["!autodocs", "!snapshot"]`.
- Query by role and ARIA state (`canvas.getByRole(…)`), as a user or assistive technology would.
  Never query by class or `data-slot`.
- To prove that nothing is exposed (a decorative element), assert that the role and the `aria-*` attributes are absent.
- Assert emitted payloads (`"onUpdate:modelValue": fn()` with `toHaveBeenCalledWith`), not only that a spy fired.
- Test the keys the ARIA pattern requires, and a key that must do nothing.
- Storybook doesn't write `update:modelValue` back into `args`.
  Use `renderWithLocalModel` from `~storybook/utils/render-with-local-model.ts` when the rendered value must follow the interaction.
- Animations are frozen in tests.

## Component Docs

Describe the ARIA pattern the component follows and its keyboard shortcuts (markdown, with a table of keys) in `parameters.docs.description.component` of the `preview.meta({ … })` call.
Keep the text in a `COMPONENT_DOCS` constant above the meta.
JSDoc on the SFC doesn't reach the docs page.
Follow `packages/ui/src/components/Switch/Switch.stories.ts`.

## Running Tests

Run the narrowest set of tests that covers the change, not the entire UI Kit suite.
Pass a path as a filter, and use the `unit` project for composables and utils.

```bash
pnpm --filter @embroiderly/ui test src/components/Switch/
pnpm --filter @embroiderly/ui test:unit src/utils/menu.test.ts
```

Run the whole suite only when a change reaches many components (tokens, shared composables, `App`, the Storybook setup).

## Baselines

Baselines live in `packages/ui/__vis__/<firefox|chrome>/__baselines__/<Component>/` and are committed.
A story without a baseline fails its test.
Add `-u` to the same filtered command to write missing and changed baselines, then re-run it without `-u` to confirm they pass.

- Review every new and changed baseline before accepting it.
- Remove a story together with the feature it covers, and delete its baselines in both browser folders.
