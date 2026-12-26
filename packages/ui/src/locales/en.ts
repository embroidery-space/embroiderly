import type { Locale } from "./types.ts";

export default Object.freeze<Locale>({
  name: "English",
  code: "en",
  dir: "ltr",
  messages: {
    a11y: {
      comboboxTrigger: "Show options",
    },
    colorPicker: {
      area: "Saturation and brightness",
      saturation: "Saturation",
      brightness: "Brightness",
      hue: "Hue",
    },
    confirmDialog: {
      cancel: "Cancel",
      no: "No",
      yes: "Yes",
    },
    dialog: {
      close: "Close",
    },
    editable: {
      input: "Editable input",
    },
    filePicker: {
      chooseFile: "Choose file",
    },
    inputColor: {
      picker: "Choose color",
    },
    inputDimensions: {
      lockAspectRatio: "Lock aspect ratio",
      unlockAspectRatio: "Unlock aspect ratio",
    },
    inputNumber: {
      roleDescription: "Number field",
      increment: "Increment",
      decrement: "Decrement",
    },
    inputTags: {
      deleteItem: "Delete item",
    },
    listbox: {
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
    splitToggle: {
      menu: "{label} options",
    },
    toast: {
      region: "Notifications",
      close: "Close",
    },
  },
});
