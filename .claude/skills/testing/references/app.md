# App tests

## Files

Tests live next to the source in `<source>.spec.ts`.

`app/vite.config.ts` splits the tests into two Vitest projects by path:

- **`components`** runs in Chrome and Firefox and covers the `components/` folders listed in the configuration.
- **`unit`** runs everything else in Node.
  It doesn't inherit the Vite configuration, so the `~` alias and `.vue` files don't work there.

For a component in a folder the configuration doesn't list, add the folder to the `include` of `components` and to the `exclude` of `unit`.

## Component tests

Render with `renderComponent` from `~test-utils/render-component.ts`.
It sets up what the component needs:

- `editorContext` provides a mocked Wasm editor, where every method is a spy.
  Pass the result of `createMockEditorContext()` to define what the methods return.
- `pinia` provides a testing store with stubbed actions.

Wrap the component in `App` from `@embroiderly/ui` when it uses tooltips, menus, or dialogs.
Follow `app/src/components/canvas/CanvasLayers.spec.ts`.

- Find elements by role and accessible name, as a user or a screen reader would.
  Names match by substring, so pass `exact: true` when one name contains another.
- Use `await expect.element(…)` for anything in the DOM, because it waits for the update.
- Check the payload of an emitted event, not only that it was emitted.
- Use `withBidi` for a translated text with a value in it, because Fluent wraps the value in invisible characters.
- Use `rightClick` to open a context menu, because a simulated right-click closes the menu in Firefox.

## End-to-end tests

They live in `app/tests/e2e/` and run the built app on the desktop and in a browser.
They are slow, so add one only for a flow that no lower level can show, such as creating, saving, and reopening a pattern.

- Put selectors and actions into the [page objects](https://webdriver.io/docs/pageobjects.md) in `app/tests/e2e/shared/`, and keep the specs readable as scenarios.
- Assert the result of the flow, not only that the canvas is still visible.
- Screenshots are kept separately for the desktop and the web, so update both.

CI runs them only for a PR into `main`, so a change that touches such a flow needs a local run:

```bash
pnpm -F @embroiderly/app test:e2e:web --spec <path>
```
