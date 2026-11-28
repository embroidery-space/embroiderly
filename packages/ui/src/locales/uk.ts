import type { Locale } from "./types.ts";

export default Object.freeze<Locale>({
  name: "Українська",
  code: "uk",
  dir: "ltr",
  messages: {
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
    inputNumber: {
      increment: "Збільшити",
      decrement: "Зменшити",
    },
    inputTags: {
      deleteItem: "Видалити елемент",
    },
    listbox: {
      search: "Пошук…",
      empty: "Немає елементів",
    },
    pagination: {
      firstPage: "Перша сторінка",
      lastPage: "Остання сторінка",
      prevPage: "Попередня сторінка",
      nextPage: "Наступна сторінка",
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
      focus: "Повідомлення ({hotkey})",
      notification: "Повідомлення",
    },
  },
});
