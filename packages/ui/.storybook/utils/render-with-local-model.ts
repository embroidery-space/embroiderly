import { reactive } from "vue";
import type { Component } from "vue";

/**
 * Storybook never writes `update:*` events back into `args`.
 * A story that passes both a model value and an `onUpdate:*` spy renders a fully controlled component that never visually changes.
 * The spy still fires, but the story's baseline would capture the state *before* the interaction.
 * Binding a local model on top keeps the spy (handlers are merged, not overwritten) while letting the rendered value follow the interaction.
 *
 * @param models - The names of the component's models.
 */
export function renderWithLocalModel<T extends object>(component: Component, tag: string, models = ["modelValue"]) {
  const bindings = models.map((name) => `v-model:${name}="local.${name}"`).join(" ");

  return (args: T) => ({
    components: { [tag]: component },
    setup: () => ({ args, local: reactive(Object.fromEntries(models.map((name) => [name, args[name as keyof T]]))) }),
    template: `<${tag} v-bind="args" ${bindings} />`,
  });
}
