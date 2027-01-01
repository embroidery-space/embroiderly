import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { useArgs } from "storybook/preview-api";

import InputTags from "./InputTags.vue";
import InputTagsDemo from "./stories/InputTagsDemo.vue";

const meta = {
  title: "Form/InputTags",
  component: InputTags,
} satisfies Meta<typeof InputTags>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Demo: Story = {
  args: {
    modelValue: ["Apple", "Banana", "Peach"],
  },
  render: (args) => {
    const [, updateArgs] = useArgs();
    return {
      components: { InputTagsDemo },
      setup: () => ({ args, updateArgs }),
      template: `<InputTagsDemo v-bind="args" @update:model-value="(modelValue) => updateArgs({ modelValue })" />`,
    };
  },
};
