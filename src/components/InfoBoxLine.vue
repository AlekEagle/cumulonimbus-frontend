<template>
  <div class="info-box-line">
    <span v-text="props.label" />
    <div class="info-box-line-inner">
      <slot name="buttons" />
      <slot name="default" />
    </div>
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
    label: string;
  }>();
</script>

<style scoped>
  .info-box-line {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
    width: stretch;
    width: -moz-available;
    width: -webkit-fill-available;
  }

  .info-box-line span {
    white-space: nowrap;
    font-weight: bold;
    font-size: 1.25rem;
    color: var(--look-page-text);
    margin-right: 0.5rem;
  }

  .info-box-line :deep(button) {
    color: var(--look-page-text);
    text-decoration: underline;
    margin-left: 0.5rem;
    padding: 0;
    margin: 0 0.5rem 0 0;
    background: none;
    border: none;
  }
</style>
