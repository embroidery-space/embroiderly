<script setup lang="ts">
import { ref } from "vue";

import Button from "../../Button/Button.vue";
import Pagination from "../Pagination.vue";

const page = ref(10);
const total = ref(100);

function shrink() {
  total.value = 20;
}
</script>

<template>
  <Pagination v-model:page="page" :total="total" :page-size="10" />
  <Button label="Shrink" @click="shrink" />
</template>
