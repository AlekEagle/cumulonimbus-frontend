<template>
  <section class="content hero-content">
    <h1 class="hero-title">
      <slot name="title" />
    </h1>
    <p class="hero-subtitle">
      <slot name="subtitle" />
    </p>
    <div class="header-actions" v-if="hasExtra">
      <slot name="extra" />
    </div>
  </section>
</template>

<script lang="ts" setup>
  // Vue Components
  // No Vue Components to import here.

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  // No Store Modules to import here.

  // External Modules
  import { useSlots, computed } from 'vue';

  const hasExtra = computed(() => useSlots()['extra']);
</script>

<style scoped>
  .hero-content {
    position: relative;
    z-index: 2;
    padding-block: clamp(2rem, 6vw, 5.5rem) 0;
    max-width: 60rem;
  }

  .hero-title,
  .hero-subtitle {
    color: var(--look-sky-text);
  }

  .header-actions {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 1rem;
  }
</style>
