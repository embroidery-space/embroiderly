<script setup lang="ts">
import { computed } from "vue";

import { useShortcuts } from "../../composables/useShortcuts.ts";
import Button from "../Button/Button.vue";
import type { ButtonProps } from "../Button/Button.vue";
import Tooltip from "../Tooltip/Tooltip.vue";
import type { TooltipProps } from "../Tooltip/Tooltip.vue";

export interface ButtonIconProps
  extends
    Omit<ButtonProps, "label" | "leadingIcon" | "trailingIcon" | "leading" | "trailing" | "square">,
    Pick<TooltipProps, "delayDuration" | "shortcut"> {
  /** The icon to display. */
  icon: string;
  /** The tooltip text. */
  tooltip: string;

  /** Additional options for the tooltip. */
  tooltipOptions?: Omit<TooltipProps, "text" | "disabled" | "delayDuration">;
}

defineOptions({ inheritAttrs: false });

const props = defineProps<ButtonIconProps>();
const buttonProps = computed<Partial<ButtonProps>>(() => ({
  href: props.href,
  target: props.target,
  rel: props.rel,
  type: props.type,

  icon: props.icon,

  variant: props.variant,
  color: props.color,
  size: props.size,

  loading: props.loading,
  loadingAuto: props.loadingAuto,
  disabled: props.disabled,

  loadingIcon: props.loadingIcon,

  onClick: props.onClick,
}));
const tooltipProps = computed<TooltipProps>(() => ({
  ...props.tooltipOptions,

  text: props.tooltip,
  shortcut: props.shortcut,

  disabled: props.disabled,
  delayDuration: props.delayDuration,
}));

useShortcuts(() => {
  if (!props.shortcut || !props.onClick) return {};
  return {
    [props.shortcut]: () => {
      if (props.disabled) return;

      const event = new MouseEvent("click");

      if (Array.isArray(props.onClick)) props.onClick.forEach((fn) => fn(event));
      else props.onClick!(event);
    },
  };
});
</script>

<template>
  <Tooltip v-bind="tooltipProps">
    <Button v-bind="{ ...$attrs, ...buttonProps }" square :aria-label="tooltip" />
  </Tooltip>
</template>
