<script setup lang="ts">
import { ref } from "vue";

import Pagination from "../Pagination.vue";
import type { PaginationProps } from "../Pagination.vue";

const props = defineProps<PaginationProps & { page?: number }>();
const emit = defineEmits<{ "update:page": [page: number] }>();

const page = ref(props.page ?? 1);
</script>

<template>
  <Pagination v-model:page="page" :total="total" :page-size="pageSize" @update:page="emit('update:page', $event)" />
</template>
