import preview from "~storybook/preview.ts";

import Kbd from "./Kbd.vue";
import KbdDemo from "./stories/KbdDemo.vue";

const meta = preview.meta({
  title: "Element/Kbd",
  component: Kbd,
});

export const Demo = meta.story({
  args: {
    value: "Shift+V-M",
    size: "md",
  },
  render: (args) => ({
    components: { KbdDemo },
    setup: () => ({ args }),
    template: `<KbdDemo v-bind="args" />`,
  }),
});
