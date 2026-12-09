<template>
  <QuickHeader>
    <template #title>
      {{ instruction.data?.name ?? 'Edit Setup Guide' }}
    </template>
    <template #subtitle>
      {{
        instruction.data?.description ??
        (instruction.loading
          ? 'Fetching setup guide…'
          : 'Add and arrange the steps users will follow.')
      }}
    </template>
    <template #extra>
      <BackButton fallback="/staff/setup-guides" />
    </template>
  </QuickHeader>
</template>

<script lang="ts" setup>
  // Vue Components
  import BackButton from '&/BackButton.vue';
  import QuickHeader from '&/QuickHeader.vue';

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  import { instructionStore } from '$/staff-space/instruction.js';

  // External Modules
  // No External Modules to import here.

  const instruction = instructionStore();
</script>
