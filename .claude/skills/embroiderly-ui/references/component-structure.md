# Component Structure

Each component lives in its own folder: `packages/ui/src/components/ComponentName/`.

| File                               | Purpose                                            |
| ---------------------------------- | -------------------------------------------------- |
| `ComponentName.vue`                | The component, with its styles in `<style module>` |
| `ComponentName.stories.ts`         | Stories, which are also the tests                  |
| `stories/ComponentNameVariant.vue` | Story-only SFCs                                    |

Don't add other files.
Code shared by several components lives in a neutral folder (e.g., `Menu/`).
Export the public component and its types from `packages/ui/src/components/index.ts`.

## Props, Emits and Slots

- Use kit-owned types.
  Don't expose or re-export third-party types.
- Don't add `class` or `ui` props.
  The consumer's attributes fall through to the root element.
- Use `defineModel` for `v-model` state, not a prop plus an emit.
- Document props with JSDoc, with `@default` where there is a default.
  Storybook reads it.
- Don't add API the app doesn't use, except cheap, conventional props (`disabled`, `size`, `placeholder`).

## Elements and ARIA

- Use the native element that already has the role.
  Add a role and ARIA state yourself only on plain elements.
- Mark purely visual icons with `aria-hidden="true"`.
- Accessible strings come from the kit's locale messages (`useLocale`).
  Add each string to every locale in `packages/ui/src/locales/`.

## Form Controls

- Wire the control to `FormField` and `Form` with `useFormField`.
- Bind `$attrs` and the `ariaAttrs` on the actual control, not the wrapper (`inheritAttrs: false`).
- Validate through `validateField`: on `change` for discrete controls, on `blur` for text controls.

## Overlays

- Dialogs use `<dialog>` with `showModal()`, through `useModalDialog`.
- Menus and popovers use `popover="auto"`.
- Tooltips and the toast region use `popover="manual"`.
- Position with `useAnchoredPopover`.
  Don't add a JS positioning library or `portal` props.
- Keep the overlay contract: `v-model:open`, `close`, and `after:leave` after the exit animation.
- Everything outside the topmost modal `<dialog>` is inert, so anything that must stay reachable (toasts) renders inside it.
- All menu components render through one shared `MenuContent` and one `MenuItem` type.
  Fix menu behavior there.

## Shared Behavior

- Look in `packages/ui/src/composables/` and `packages/ui/src/utils/` before writing behavior.
  The first component that needs shared behavior creates the composable.
- Logic with no Vue dependency goes to `utils/`, so that Node can test it.
- Use `provide`/`inject` only for state that belongs to a subtree (the app's locale and hotkeys, `Form`/`FormField`).
- Create IDs with Vue's `useId`.
