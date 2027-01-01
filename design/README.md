# Design

Design files for the Embroiderly, made in [pen.dev](https://pen.dev). They hold the kit's colors, typography, spacing and component styles, so screens can be designed with the same building blocks as the app.

To see the components in action, including hover, focus and other interactive states that the design files leave out, visit [UI Kit website](https://ui.embroiderly.niusia.me/).

## Files

- `embroiderly-ui.lib.pen`: the UI Kit library. Other design files link to it.
- `embroiderly.pen`: the main app design.

## UI Kit coverage

<table>
  <thead>
    <tr>
      <th align="left">Component</th>
      <th align="center">Design</th>
      <th align="left">Reason</th>
      <th align="left">Notes</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th colspan="4" align="left"><strong>General</strong></th>
    </tr>
    <tr>
      <td>App</td>
      <td align="center">❌</td>
      <td>No visuals of its own</td>
      <td></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th colspan="4" align="left"><strong>Layout</strong></th>
    </tr>
    <tr>
      <td>Splitter</td>
      <td align="center">❌</td>
      <td>No visuals of its own</td>
      <td></td>
    </tr>
    <tr>
      <td>Toolbar</td>
      <td align="center">❌</td>
      <td>No visuals of its own</td>
      <td></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th colspan="4" align="left"><strong>Element</strong></th>
    </tr>
    <tr>
      <td>Button</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>ButtonIcon</td>
      <td align="center">✅</td>
      <td></td>
      <td>Covered by the <code>square</code> variants of <code>Button</code>, without the tooltip.</td>
    </tr>
    <tr>
      <td>Icon</td>
      <td align="center">✅</td>
      <td></td>
      <td>One variant per icon in <a href="../app/public/icons.svg"><code>icons.svg</code></a>.</td>
    </tr>
    <tr>
      <td>Kbd</td>
      <td align="center">❌</td>
      <td>Never used on its own</td>
      <td></td>
    </tr>
    <tr>
      <td>Progress</td>
      <td align="center">❌</td>
      <td>Only appears dynamically</td>
      <td></td>
    </tr>
    <tr>
      <td>Separator</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th colspan="4" align="left"><strong>Form</strong></th>
    </tr>
    <tr>
      <td>Checkbox</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>ColorPicker</td>
      <td align="center">❌</td>
      <td>Only visible in a popover</td>
      <td></td>
    </tr>
    <tr>
      <td>Editable</td>
      <td align="center">❌</td>
      <td>No visuals of its own</td>
      <td></td>
    </tr>
    <tr>
      <td>Form</td>
      <td align="center">❌</td>
      <td>No visuals of its own</td>
      <td></td>
    </tr>
    <tr>
      <td>FormField</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>FormFieldGroup</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>FormFieldSet</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>Input</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>InputColor</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>InputDimensions</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>InputFile</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>InputNumber</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>InputTags</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>Listbox</td>
      <td align="center">❌</td>
      <td>Never used on its own</td>
      <td></td>
    </tr>
    <tr>
      <td>RadioGroup</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>Select</td>
      <td align="center">✅</td>
      <td></td>
      <td>Only the trigger, the menu appears dynamically.</td>
    </tr>
    <tr>
      <td>SplitToggle</td>
      <td align="center">✅</td>
      <td></td>
      <td>Without the menu, which appears dynamically.</td>
    </tr>
    <tr>
      <td>Switch</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>Textarea</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>Toggle</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>ToggleGroup</td>
      <td align="center">✅</td>
      <td></td>
      <td>On the same page as <code>Toggle</code>.</td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th colspan="4" align="left"><strong>Data</strong></th>
    </tr>
    <tr>
      <td>Tree</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th colspan="4" align="left"><strong>Navigation</strong></th>
    </tr>
    <tr>
      <td>Menubar</td>
      <td align="center">❌</td>
      <td>Built in the app design</td>
      <td>Made of <code>Button</code>s with the <code>ghost</code> variant.</td>
    </tr>
    <tr>
      <td>Pagination</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>Tabs</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
  </tbody>
  <tbody>
    <tr>
      <th colspan="4" align="left"><strong>Overlay</strong></th>
    </tr>
    <tr>
      <td>BlockUI</td>
      <td align="center">❌</td>
      <td>Only appears dynamically</td>
      <td></td>
    </tr>
    <tr>
      <td>ConfirmDialog</td>
      <td align="center">❌</td>
      <td>Only appears dynamically</td>
      <td></td>
    </tr>
    <tr>
      <td>ContextMenu</td>
      <td align="center">❌</td>
      <td>Only appears dynamically</td>
      <td></td>
    </tr>
    <tr>
      <td>Dialog</td>
      <td align="center">✅</td>
      <td></td>
      <td>Without the backdrop, which depends on the screen behind the dialog.</td>
    </tr>
    <tr>
      <td>DropdownMenu</td>
      <td align="center">❌</td>
      <td>Only appears dynamically</td>
      <td></td>
    </tr>
    <tr>
      <td>Menu</td>
      <td align="center">❌</td>
      <td>Only appears dynamically</td>
      <td></td>
    </tr>
    <tr>
      <td>Popover</td>
      <td align="center">✅</td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>Toast</td>
      <td align="center">❌</td>
      <td>Only appears dynamically</td>
      <td></td>
    </tr>
    <tr>
      <td>Tooltip</td>
      <td align="center">❌</td>
      <td>Only appears dynamically</td>
      <td></td>
    </tr>
  </tbody>
</table>
