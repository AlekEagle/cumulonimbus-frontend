<template>
  <QuickHeader>
    <template #title>
      {{ instruction.data?.name ?? 'Setup Guide' }}
    </template>
    <template #subtitle>
      {{
        instruction.data?.description ??
        "It won't take you more than a few minutes to get set up."
      }}
    </template>
    <template #extra>
      <div class="guide-header-actions">
        <BackButton fallback="/dashboard/setup-guides" />
      </div>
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
  import { instructionStore } from '$/user-space/instruction.js';

  // External Modules
  // No External Modules to import here.

  const instruction = instructionStore();
</script>

<style scoped>
  .guide-header-actions {
    margin-top: 1rem;
  }
</style>
