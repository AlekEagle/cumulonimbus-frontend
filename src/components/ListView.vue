<template>
  <div :class="['list-view', { grow: props.grow, padding: props.padding }]">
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

  const props = defineProps<{
    grow?: boolean;
    padding?: boolean;
  }>();
</script>

<style scoped>
  .list-view {
    display: flex;
    flex-direction: column;
  }

  .list-view.grow {
    width: stretch;
    width: -moz-available;
    width: -webkit-fill-available;
  }

  .list-view.padding {
    padding: 0 2rem;
  }

  @media (max-width: 768px) {
    .list-view.padding {
      padding: 0 1rem;
    }
  }
</style>
