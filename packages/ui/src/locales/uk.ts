import type { Locale } from "./types.ts";

export default Object.freeze<Locale>({
  name: "Українська",
  code: "uk",
  dir: "ltr",
  messages: {
    a11y: {
      comboboxTrigger: "Показати варіанти",

      editableInput: "Поле для редагування",

      numberFieldRoleDescription: "Числове поле",
      numberFieldIncrement: "Збільшити",
      numberFieldDecrement: "Зменшити",

      paginationLabel: "Пагінація",
      paginationFirst: "Перша сторінка",
      paginationPrev: "Попередня сторінка",
      paginationNext: "Наступна сторінка",
      paginationLast: "Остання сторінка",
      paginationPage: "Сторінка {page}",

      toastLabel: "Повідомлення",
      toastViewportLabel: "Повідомлення ({hotkey})",
    },
    confirmDialog: {
      cancel: "Скасувати",
      no: "Ні",
      yes: "Так",
    },
    dialog: {
      close: "Закрити",
    },
    filePicker: {
      chooseFile: "Вибрати файл",
    },
    inputDimensions: {
      lockAspectRatio: "Зафіксувати співвідношення сторін",
      unlockAspectRatio: "Зняти фіксацію співвідношення сторін",
    },
    inputTags: {
      deleteItem: "Видалити елемент",
    },
    listbox: {
      search: "Пошук…",
      empty: "Немає елементів",
    },
    select: {
      search: "Пошук…",
      noData: "Немає даних",
      noMatches: "Збігів не знайдено",
    },
    slider: {
      thumb: "Повзунок",
    },
    toast: {
      close: "Закрити",
    },
  },
});
