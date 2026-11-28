import type { Locale } from "./types.ts";

export default Object.freeze<Locale>({
  name: "English",
  code: "en",
  dir: "ltr",
  messages: {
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
    inputNumber: {
      increment: "Increment",
      decrement: "Decrement",
    },
    inputTags: {
      deleteItem: "Delete item",
    },
    listbox: {
      search: "Search…",
      empty: "No items",
    },
    pagination: {
      firstPage: "First page",
      lastPage: "Last page",
      prevPage: "Previous page",
      nextPage: "Next page",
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
      focus: "Notifications ({hotkey})",
      notification: "Notification",
    },
  },
});
