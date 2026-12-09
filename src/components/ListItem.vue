<template>
  <div
    :class="['list-item', { interactive: hasInteractListener }]"
    @click="handleClick"
    @keydown.enter="handleClick"
    :tabindex="hasInteractListener ? 0 : -1"
  >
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
  import { computed, getCurrentInstance } from 'vue';

  const emit = defineEmits<{
    (e: 'interact', event: MouseEvent | KeyboardEvent): void;
  }>();

  const instance = getCurrentInstance(),
    hasInteractListener = computed(() => !!instance?.vnode.props?.onInteract);

  function handleClick(event: MouseEvent | KeyboardEvent) {
    if (hasInteractListener.value) emit('interact', event);
  }
</script>

<style scoped>
  .list-item {
    display: flex;
    align-items: center;
    flex-direction: row;
    border-top: 0.5px solid var(--look-page-text);
    border-bottom: 0.5px solid var(--look-page-text);
    overflow: hidden;
  }

  .list-item.interactive {
    cursor: pointer;
    transition: background var(--theme-switch-time) ease;
  }

  .list-item.interactive:hover,
  .list-item.interactive:focus-visible {
    background: var(--look-page-card);
  }

  .list-item:first-child {
    border-top-width: 1px;
  }
  .list-item:last-child {
    border-bottom-width: 1px;
  }
</style>
