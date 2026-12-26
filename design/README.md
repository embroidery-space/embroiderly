# Design

Design files for the Embroiderly, made in [pen.dev](https://pen.dev). They hold the kit's colors, typography, spacing and component styles, so screens can be designed with the same building blocks as the app.

To see the components in action, including hover, focus and other interactive states that the design files leave out, visit [UI Kit webstie](https://ui.embroiderly.niusia.me/).

## Files

- `embroiderly-ui.lib.pen`: the UI Kit library. Other design files link to it.
- `embroiderly.pen`: the main app design.

## UI Kit coverage

| Component       | Design | Reason                    | Notes                                                              |
| --------------- | :----: | ------------------------- | ------------------------------------------------------------------ |
| **General**     |        |                           |                                                                    |
| App             |   ❌   | No visuals of its own     |                                                                    |
| **Layout**      |        |                           |                                                                    |
| Splitter        |   ❌   | No visuals of its own     |                                                                    |
| Toolbar         |   ❌   | No visuals of its own     |                                                                    |
| **Element**     |        |                           |                                                                    |
| Button          |   ✅   |                           |                                                                    |
| ButtonIcon      |   ✅   |                           | Covered by the `square` variants of `Button`, without the tooltip. |
| Icon            |   ✅   |                           | One variant per icon in [`icons.svg`](../app/public/icons.svg).    |
| Kbd             |   ✅   |                           |                                                                    |
| Progress        |   ✅   |                           |                                                                    |
| Separator       |   ✅   |                           |                                                                    |
| **Form**        |        |                           |                                                                    |
| Checkbox        |   ✅   |                           |                                                                    |
| ColorPicker     |   ❌   | Only visible in a popover |                                                                    |
| Editable        |   ❌   | No visuals of its own     |                                                                    |
| Form            |   ❌   | No visuals of its own     |                                                                    |
| FormField       |   ✅   |                           |                                                                    |
| FormFieldGroup  |   ✅   |                           |                                                                    |
| FormFieldSet    |   ✅   |                           |                                                                    |
| Input           |   ✅   |                           |                                                                    |
| InputColor      |   ✅   |                           |                                                                    |
| InputDimensions |   ❌   | Not designed yet          |                                                                    |
| InputFile       |   ❌   | Not designed yet          |                                                                    |
| InputNumber     |   ✅   |                           |                                                                    |
| InputTags       |   ✅   |                           |                                                                    |
| Listbox         |   ❌   | Not designed yet          |                                                                    |
| RadioGroup      |   ✅   |                           |                                                                    |
| Select          |   ❌   | Not designed yet          |                                                                    |
| SplitToggle     |   ❌   | Not designed yet          |                                                                    |
| Switch          |   ✅   |                           |                                                                    |
| Textarea        |   ✅   |                           |                                                                    |
| Toggle          |   ❌   | Not designed yet          |                                                                    |
| ToggleGroup     |   ❌   | Not designed yet          |                                                                    |
| **Data**        |        |                           |                                                                    |
| Tree            |   ❌   | Not designed yet          |                                                                    |
| **Navigation**  |        |                           |                                                                    |
| Menubar         |   ✅   |                           |                                                                    |
| Pagination      |   ✅   |                           |                                                                    |
| Tabs            |   ❌   | Not designed yet          |                                                                    |
| **Overlay**     |        |                           |                                                                    |
| BlockUI         |   ❌   | Not designed yet          |                                                                    |
| ConfirmDialog   |   ❌   | Not designed yet          |                                                                    |
| ContextMenu     |   ✅   |                           | Uses the `Menu` design.                                            |
| Dialog          |   ❌   | Not designed yet          |                                                                    |
| DropdownMenu    |   ✅   |                           | Uses the `Menu` design.                                            |
| Menu            |   ✅   |                           |                                                                    |
| Popover         |   ❌   | Not designed yet          |                                                                    |
| Toast           |   ❌   | Not designed yet          |                                                                    |
| Tooltip         |   ❌   | Not designed yet          |                                                                    |
