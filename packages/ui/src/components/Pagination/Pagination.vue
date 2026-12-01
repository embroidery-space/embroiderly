<script setup lang="ts">
import { useForwardPropsEmits } from "reka-ui";
import type { PaginationRootEmits, PaginationRootProps } from "reka-ui";
import { Pagination } from "reka-ui/namespaced";

import Button from "../Button/Button.vue";

export type PaginationProps = PaginationRootProps;
export type PaginationEmits = PaginationRootEmits;

const props = defineProps<PaginationProps>();
const emit = defineEmits<PaginationEmits>();

const forwarded = useForwardPropsEmits(props, emit);
</script>

<template>
  <Pagination.Root v-bind="forwarded" data-slot="root">
    <Pagination.List data-slot="list" :class="$style.list">
      <template #default="{ items }">
        <Pagination.First as-child>
          <Button square variant="outline" color="neutral" icon="chevrons-left" data-slot="first" />
        </Pagination.First>

        <Pagination.Prev as-child>
          <Button square variant="outline" color="neutral" icon="chevron-left" data-slot="prev" />
        </Pagination.Prev>

        <template v-for="(item, index) in items" :key="`${item.type}-${item.type === 'page' ? item.value : index}`">
          <Pagination.ListItem v-if="item.type === 'page'" as-child :value="item.value">
            <Button
              square
              :variant="item.value === props.page ? 'solid' : 'outline'"
              :color="item.value === props.page ? 'primary' : 'neutral'"
              :label="String(item.value)"
              data-slot="item"
              :class="$style.item"
            />
          </Pagination.ListItem>
          <Pagination.Ellipsis v-else as-child>
            <Button
              square
              variant="outline"
              color="neutral"
              icon="ellipsis"
              :disabled="disabled"
              data-slot="ellipsis"
            />
          </Pagination.Ellipsis>
        </template>

        <Pagination.Next as-child>
          <Button square variant="outline" color="neutral" icon="chevron-right" data-slot="next" />
        </Pagination.Next>

        <Pagination.Last as-child>
          <Button square variant="outline" color="neutral" icon="chevrons-right" data-slot="last" />
        </Pagination.Last>
      </template>
    </Pagination.List>
  </Pagination.Root>
</template>

<style module>
.list {
  display: flex;
  gap: calc(var(--spacing) * 1);
  align-items: center;
}

.item {
  width: calc(var(--spacing) * 7);
  height: calc(var(--spacing) * 7);
}
</style>
