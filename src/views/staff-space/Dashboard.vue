<template>
  <div class="dashboard content">
    <nav class="dashboard-links" aria-label="Dashboard">
      <RouterButton to="/staff/users" text="Users" title="Manage all users" />
      <RouterButton to="/staff/files" text="Files" title="Manage all files" />
      <RouterButton
        to="/staff/domains"
        text="Domains"
        title="Manage all domains"
      />
      <RouterButton
        to="/staff/setup-guides"
        text="Setup Guides"
        title="Manage all setup guides"
      />
      <RouterButton
        to="/staff/kill-switches"
        text="Kill Switches"
        title="Manage all kill switches"
      />
      <RouterButton
        to="/staff/utilities"
        text="Utilities"
        title="Access staff utilities"
      />
      <button
        @click="
          toast.show('I\'m so evil I do something >:)', ToastType.ERROR, 10e3)
        "
      >
        Evil button that does nothing but the nothing is evil
      </button>
    </nav>
  </div>
</template>

<script lang="ts" setup>
  // Vue Components
  import RouterButton from '&/RouterButton.vue';

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  import { toastStore, ToastType } from '$/toast.js';

  // External Modules
  // No External Modules to import here.

  const toast = toastStore();
</script>

<style scoped>
  .dashboard {
    padding-block: clamp(2rem, 5vw, 4rem) clamp(3.5rem, 8vw, 6.5rem);
    color: var(--look-page-text);
    transition: color var(--theme-switch-time) ease;
  }

  .dashboard-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 0.75rem;
    margin: 1.5rem 0 2.5rem;
  }
</style>
