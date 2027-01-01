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

    editableInput: string;

    numberFieldRoleDescription: string;
    numberFieldIncrement: string;
    numberFieldDecrement: string;

    paginationLabel: string;
    paginationFirst: string;
    paginationPrev: string;
    paginationNext: string;
    paginationLast: string;
    paginationPage: string;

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
  filePicker: {
    chooseFile: string;
  };
  inputDimensions: {
    lockAspectRatio: string;
    unlockAspectRatio: string;
  };
  inputTags: {
    deleteItem: string;
  };
  listbox: {
    search: string;
    empty: string;
  };
  select: {
    search: string;
    noData: string;
    noMatches: string;
  };
  slider: {
    thumb: string;
  };
  toast: {
    close: string;
  };
};
