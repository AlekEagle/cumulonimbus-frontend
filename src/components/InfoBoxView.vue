<template>
  <div class="info-box">
    <slot />
  </div>
</template>

<script lang="ts" setup>
  // Vue Components
  // No Vue Components to import here.

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  // No Store Modules to import here.

  // External Modules
  // No External Modules to import here.
</script>

<style scoped>
  .info-box {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
    margin-bottom: 2rem;
    border: 1px solid var(--look-page-text);
    padding: 1rem;
    border-radius: 0.5rem;
    min-width: 60vw;
    max-width: 80vw;
    overflow: auto;
  }
</style>
