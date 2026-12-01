<template>
  <div class="side-drawer-test">
    <SideDrawer />
    <div class="side-drawer-test-content">
      <h2>Content</h2>
      <p>Content alongside the side drawer.</p>
    </div>
  </div>
</template>

<script lang="ts" setup>
  // Vue Components
  import SideDrawer from '&/SideDrawer.vue';

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  // No Store Modules to import here.

  // External Modules
  // No External Modules to import here.
</script>

<style scoped>
  .side-drawer-test {
    display: flex;
    min-height: 20rem;
  }

  .side-drawer-test-content {
    flex: 1;
    min-width: 0;
    padding: 1rem 4rem;
  }
</style>
