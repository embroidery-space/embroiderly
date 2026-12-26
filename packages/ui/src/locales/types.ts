export interface Locale {
  name: string;
  code: string;
  dir: Direction;
  messages: Messages;
}

export type Direction = "ltr" | "rtl";

export type Messages = {
  /** Accessible labels of the Reka UI primitives. */
  a11y: {
    comboboxTrigger: string;

    toastLabel: string;
    toastViewportLabel: string;
  };
  confirmDialog: {
    cancel: string;
    no: string;
    yes: string;
  };
  dialog: {
    close: string;
  };
  editable: {
    input: string;
  };
  filePicker: {
    chooseFile: string;
  };
  inputDimensions: {
    lockAspectRatio: string;
    unlockAspectRatio: string;
  };
  inputNumber: {
    roleDescription: string;
    increment: string;
    decrement: string;
  };
  inputTags: {
    deleteItem: string;
  };
  listbox: {
    empty: string;
  };
  pagination: {
    label: string;
    first: string;
    prev: string;
    next: string;
    last: string;
    page: string;
  };
  splitToggle: {
    menu: string;
  };
  toast: {
    close: string;
  };
};
