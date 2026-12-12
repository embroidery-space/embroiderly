import preview from "~storybook/preview.ts";

import BlockUI from "./BlockUI.vue";
import BlockUIDemo from "./stories/BlockUIDemo.vue";

const COMPONENT_DOCS = `
Sets \`aria-busy\`, so assistive technology knows the content is being updated.
While blocked, pointer input to the content is prevented. Keyboard focus is not trapped.
`;

const meta = preview.meta({
  title: "Overlay/BlockUI",
  component: BlockUI,
  parameters: {
    docs: {
      description: {
        component: COMPONENT_DOCS,
      },
    },
  },
  render: (args) => ({
    components: { BlockUIDemo },
    setup: () => ({ args }),
    template: `<BlockUIDemo v-bind="args" />`,
  }),
});

export const Demo = meta.story({
  args: { blocked: false },
});

export const Blocked = meta.story({
  args: { blocked: true },
});
