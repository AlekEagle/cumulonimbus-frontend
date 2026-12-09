<template>
  <div
    :class="[
      'list-column',
      {
        'fit-content': props.fitContent,
        'no-wrap': props.noWrap,
        'no-ellipsis': props.noEllipsis,
      },
    ]"
    @click="handlePassthrough"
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
  // No External Modules to import here.

  const props = defineProps<{
    fitContent?: boolean;
    noWrap?: boolean;
    dontPassClick?: boolean;
    noEllipsis?: boolean;
  }>();

  function handlePassthrough(event: MouseEvent) {
    if (props.dontPassClick) {
      event.stopPropagation();
    }
  }
</script>

<style scoped>
  .list-column {
    width: 100%;
    color: var(--look-page-text);
    padding: 8px;
    line-height: 1;
  }

  .list-column.fit-content {
    width: fit-content;
    white-space: nowrap;
  }

  .list-column.no-wrap {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .list-column.no-ellipsis {
    text-overflow: initial;
  }
</style>

<style>
  .list-button-container:hover,
  .list-button-container:focus-within {
    filter: drop-shadow(0 0 5px var(--look-page-text));
  }

  .list-button-container:has(span.list-button.dangerous):hover,
  .list-button-container:has(span.list-button.dangerous):focus-within {
    filter: drop-shadow(0 0 5px var(--look-dangerous-text));
  }

  .list-column .list-button-container {
    display: inline-flex;
    transition: filter var(--theme-switch-time) ease;
  }

  .list-column span.list-button {
    display: inline-block;
    width: 24px;
    height: 24px;
    background-color: var(--look-page-text);
    transition: background-color var(--theme-switch-time) ease;
    cursor: pointer;
  }
</style>
