import preview from "~storybook/preview.ts";

import Icon from "./Icon.vue";
import IconSizes from "./stories/IconSizes.vue";

const meta = preview.meta({
  title: "Element/Icon",
  component: Icon,
});

export const Demo = meta.story({
  args: { name: "rocket" },
});

export const Sizes = meta.story({
  args: { name: "palette" },
  render: () => ({
    components: { IconSizes },
    template: `<IconSizes />`,
  }),
});
