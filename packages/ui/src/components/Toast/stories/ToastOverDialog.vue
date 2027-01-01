<script setup lang="ts">
import Dialog from "../../Dialog/Dialog.vue";

import ToastDynamic from "./ToastDynamic.vue";
</script>

<template>
  <ToastDynamic />

  <Dialog open title="Dialog Title" fullscreen />
</template>
