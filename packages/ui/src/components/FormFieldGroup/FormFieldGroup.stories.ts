import preview from "~storybook/preview.ts";

import FormFieldGroup from "./FormFieldGroup.vue";
import FormFieldGroupDemo from "./stories/FormFieldGroupDemo.vue";
import FormFieldGroupWithButtons from "./stories/FormFieldGroupWithButtons.vue";
import FormFieldGroupWithInput from "./stories/FormFieldGroupWithInput.vue";
import FormFieldGroupWithInputNumber from "./stories/FormFieldGroupWithInputNumber.vue";

const meta = preview.meta({
  title: "Form/FormFieldGroup",
  component: FormFieldGroup,
});

export const Demo = meta.story({
  render: (args) => ({
    components: { FormFieldGroupDemo },
    setup: () => ({ args }),
    template: `<FormFieldGroupDemo v-bind="args" />`,
  }),
});

export const WithButtons = meta.story({
  render: () => ({
    components: { FormFieldGroupWithButtons },
    template: `<FormFieldGroupWithButtons />`,
  }),
});

export const WithInput = meta.story({
  render: () => ({
    components: { FormFieldGroupWithInput },
    template: `<FormFieldGroupWithInput />`,
  }),
});

export const WithInputNumber = meta.story({
  render: () => ({
    components: { FormFieldGroupWithInputNumber },
    template: `<FormFieldGroupWithInputNumber />`,
  }),
});
