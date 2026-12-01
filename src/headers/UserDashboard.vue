<template>
  <QuickHeader>
    <template #title>Dashboard</template>
    <template #subtitle>
      Welcome back, {{ user.account?.user.username }}.
    </template>
  </QuickHeader>
</template>

<script setup lang="ts">
  // Vue Components
  import QuickHeader from '&/QuickHeader.vue';

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  import { userStore } from '$/user.js';

  // External Modules
  // No External Modules to import here.

  const user = userStore();
</script>
