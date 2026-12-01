<template>
  <QuickHeader>
    <template #title>Testing Zone</template>
    <template #subtitle>WARNING: Contents may be epicsauce!</template>
    <template #extra>
      <Select v-model="testing.currentItem" @change="testing.updateRouteHash">
        <option v-for="(_, id) in testing.availableItems" :key="id" :value="id">
          {{ id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) }}
        </option>
      </Select>
    </template>
  </QuickHeader>
</template>

<script setup lang="ts">
  // Vue Components
  import QuickHeader from '&/QuickHeader.vue';
  import Select from '&/Select.vue';

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  import { testingStore } from '$/testing.js';

  // External Modules
  // No External Modules to import here.

  const testing = testingStore();
</script>
