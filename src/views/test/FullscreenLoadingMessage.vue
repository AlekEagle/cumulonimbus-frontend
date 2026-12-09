<template>
  <div class="content">
    <nav aria-label="Fullscreen Loading Message">
      <button @click="fsm">
        Show fullscreen loading message for 5s
      </button>
      <button @click="fullscreenLoadingMessage!.show()">
        Show fullscreen loading message forever
      </button>
    </nav>
  </div>
  <FullscreenLoadingMessage ref="fullscreenLoadingMessage" />
</template>

<script lang="ts" setup>
  // Vue Components
  import FullscreenLoadingMessage from '&/FullscreenLoadingMessage.vue';

  // In-House Modules
  import { wait } from '#/wait.js';

  // Store Modules
  // No Store Modules to import here.

  // External Modules
  import { ref } from 'vue';

  const fullscreenLoadingMessage =
    ref<InstanceType<typeof FullscreenLoadingMessage>>();

  async function fsm() {
    await fullscreenLoadingMessage.value!.show();
    await wait(5000);
    fullscreenLoadingMessage.value!.hide();
  }
</script>

<style scoped>
  .content {
    padding-block: clamp(2rem, 5vw, 4rem) clamp(3.5rem, 8vw, 6.5rem);
    color: var(--look-page-text);
    transition: color var(--theme-switch-time) ease;
  }

  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 0.75rem;
    margin: 1.5rem 0 2.5rem;
  }
</style>
