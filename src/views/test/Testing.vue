<template>
  <KeepAlive>
    <component :is="testing.availableItems[testing.currentItem]" />
  </KeepAlive>
</template>

<script lang="ts" setup>
  // Vue Components
  // No Vue Components to import here.

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  import { testingStore } from '$/testing.js';

  // External Modules
  import { onMounted } from 'vue';

  const testing = testingStore();

  onMounted(() => {
    testing.hydrateFromRouteHash();
  });
</script>

<style>
  .test-select {
    margin: 0 0 1rem;
  }
</style>
