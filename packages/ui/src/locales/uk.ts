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
    pagination: {
      label: "Пагінація",
      first: "Перша сторінка",
      prev: "Попередня сторінка",
      next: "Наступна сторінка",
      last: "Остання сторінка",
      page: "Сторінка {page}",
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
