import type { Locale } from "./types.ts";

export default Object.freeze<Locale>({
  name: "English",
  code: "en",
  dir: "ltr",
  messages: {
    a11y: {
      comboboxTrigger: "Show options",

      editableInput: "Editable input",

      numberFieldRoleDescription: "Number field",
      numberFieldIncrement: "Increment",
      numberFieldDecrement: "Decrement",

      toastLabel: "Notification",
      toastViewportLabel: "Notifications ({hotkey})",
    },
    confirmDialog: {
      cancel: "Cancel",
      no: "No",
      yes: "Yes",
    },
    dialog: {
      close: "Close",
    },
    filePicker: {
      chooseFile: "Choose file",
    },
    inputDimensions: {
      lockAspectRatio: "Lock aspect ratio",
      unlockAspectRatio: "Unlock aspect ratio",
    },
    inputTags: {
      deleteItem: "Delete item",
    },
    listbox: {
      search: "Search…",
      empty: "No items",
    },
    pagination: {
      label: "Pagination",
      first: "First page",
      prev: "Previous page",
      next: "Next page",
      last: "Last page",
      page: "Page {page}",
    },
    select: {
      search: "Search…",
      noData: "No data",
      noMatches: "No matches",
    },
    slider: {
      thumb: "Thumb",
    },
    toast: {
      close: "Close",
    },
  },
});
