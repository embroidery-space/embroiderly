<script setup lang="ts">
import { computed, watchEffect } from "vue";

import { useLocale } from "../../composables/useLocale.ts";
import { getPageRange } from "../../utils/pagination.ts";
import Button from "../Button/Button.vue";

export interface PaginationProps {
  /** The number of items in the whole list. */
  total?: number;
  /** The number of items shown on a single page. */
  pageSize: number;
}

/** The current page, starting from `1`. */
const page = defineModel<number>("page", { default: 1 });

const { total = 0, pageSize } = defineProps<PaginationProps>();

const locale = useLocale();

const pageCount = computed(() => Math.max(1, Math.ceil(total / (pageSize || 1))));
const items = computed(() => getPageRange(page.value, pageCount.value));

// The page can end up out of range when `total` or `pageSize` changes.
watchEffect(() => {
  const clamped = Math.min(Math.max(page.value, 1), pageCount.value);
  if (clamped !== page.value) page.value = clamped;
});

function goTo(value: number) {
  page.value = value;
}
</script>

<template>
  <nav :aria-label="locale.messages.pagination.label" data-slot="pagination">
    <ul data-slot="pagination-list" :class="$style.list">
      <li :class="$style.item">
        <Button
          square
          variant="outline"
          color="neutral"
          icon="chevrons-left"
          :aria-label="locale.messages.pagination.first"
          :disabled="page <= 1"
          data-slot="pagination-first"
          @click="goTo(1)"
        />
      </li>

      <li :class="$style.item">
        <Button
          square
          variant="outline"
          color="neutral"
          icon="chevron-left"
          :aria-label="locale.messages.pagination.prev"
          :disabled="page <= 1"
          data-slot="pagination-prev"
          @click="goTo(page - 1)"
        />
      </li>

      <template v-for="(item, index) in items" :key="item.type === 'page' ? item.value : `ellipsis-${index}`">
        <li v-if="item.type === 'page'" :class="$style.item">
          <Button
            square
            :variant="item.value === page ? 'solid' : 'outline'"
            :color="item.value === page ? 'primary' : 'neutral'"
            :label="String(item.value)"
            :aria-label="locale.messages.pagination.page.replace('{page}', String(item.value))"
            :aria-current="item.value === page ? 'page' : undefined"
            data-slot="pagination-page"
            :class="$style.page"
            @click="goTo(item.value)"
          />
        </li>
        <li v-else aria-hidden="true" :class="$style.item">
          <Button square variant="outline" color="neutral" icon="ellipsis" data-slot="pagination-ellipsis" />
        </li>
      </template>

      <li :class="$style.item">
        <Button
          square
          variant="outline"
          color="neutral"
          icon="chevron-right"
          :aria-label="locale.messages.pagination.next"
          :disabled="page >= pageCount"
          data-slot="pagination-next"
          @click="goTo(page + 1)"
        />
      </li>

      <li :class="$style.item">
        <Button
          square
          variant="outline"
          color="neutral"
          icon="chevrons-right"
          :aria-label="locale.messages.pagination.last"
          :disabled="page >= pageCount"
          data-slot="pagination-last"
          @click="goTo(pageCount)"
        />
      </li>
    </ul>
  </nav>
</template>

<style module>
.list {
  display: flex;
  gap: calc(var(--spacing) * 1);
  align-items: center;

  margin: 0;
  padding: 0;

  list-style: none;
}

.item {
  display: flex;
}

.page {
  width: calc(var(--spacing) * 7);
  height: calc(var(--spacing) * 7);
}
</style>
