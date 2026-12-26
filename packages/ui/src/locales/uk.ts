import type { Locale } from "./types.ts";

export default Object.freeze<Locale>({
  name: "Українська",
  code: "uk",
  dir: "ltr",
  messages: {
    a11y: {
      comboboxTrigger: "Показати варіанти",
    },
    colorPicker: {
      area: "Насиченість та яскравість",
      saturation: "Насиченість",
      brightness: "Яскравість",
      hue: "Відтінок",
    },
    confirmDialog: {
      cancel: "Скасувати",
      no: "Ні",
      yes: "Так",
    },
    dialog: {
      close: "Закрити",
    },
    editable: {
      input: "Поле для редагування",
    },
    filePicker: {
      chooseFile: "Вибрати файл",
    },
    inputColor: {
      picker: "Вибрати колір",
    },
    inputDimensions: {
      lockAspectRatio: "Зафіксувати співвідношення сторін",
      unlockAspectRatio: "Зняти фіксацію співвідношення сторін",
    },
    inputNumber: {
      roleDescription: "Числове поле",
      increment: "Збільшити",
      decrement: "Зменшити",
    },
    inputTags: {
      deleteItem: "Видалити елемент",
    },
    listbox: {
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
    splitToggle: {
      menu: "Варіанти: {label}",
    },
    toast: {
      region: "Повідомлення",
      close: "Закрити",
    },
  },
});
