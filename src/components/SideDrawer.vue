<template>
  <div
    ref="drawerShell"
    class="side-drawer-shell"
    :class="{ 'side-drawer-open': isOpen, 'side-drawer-narrow': panelIsNarrow }"
    :style="{ '--desktop-drawer-width': desktopDrawerWidth }"
  >
    <div class="hamburger-button-container">
      <button
        class="hamburger-button"
        type="button"
        :aria-expanded="isOpen"
        :aria-label="isOpen ? 'Close sidebar' : 'Open sidebar'"
        @click="toggle()"
      >
        <span class="hamburger-line" />
        <span class="hamburger-line" />
        <span class="hamburger-line" />
      </button>
    </div>
    <Transition name="drawer" @after-leave="panelIsNarrow = isNarrow">
      <div
        v-show="isOpen"
        class="side-drawer"
        :inert="!isOpen"
        :aria-hidden="!isOpen"
      >
        <slot>
          <h1>What a cool looking side drawer!</h1>
        </slot>
      </div>
    </Transition>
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
  import { computed, ref, watch } from 'vue';
  import {
    useElementSize,
    useMediaQuery,
    useParentElement,
  } from '@vueuse/core';

  const props = defineProps<{
    hiddenByDefault?: boolean;
  }>();

  const drawerShell = ref<HTMLElement | null>(null);
  const { width: parentWidth } = useElementSize(useParentElement(drawerShell));
  const desktopDrawerWidth = computed(() =>
    parentWidth.value ? `${parentWidth.value * 0.33}px` : '33vw',
  );
  const isNarrow = useMediaQuery('(max-width: 768px)');
  const isOpen = ref(!isNarrow.value && !props.hiddenByDefault);
  const panelIsNarrow = ref(isNarrow.value);

  watch(isNarrow, (narrow) => {
    if (!narrow || !isOpen.value) {
      panelIsNarrow.value = narrow;
    }
    isOpen.value = !narrow && !props.hiddenByDefault;
  });

  function open() {
    isOpen.value = true;
  }

  function close() {
    isOpen.value = false;
  }

  function toggle() {
    isOpen.value = !isOpen.value;
  }

  defineExpose({
    open,
    close,
    toggle,
    isNarrow: panelIsNarrow,
  });
</script>

<style scoped>
  @property --side-drawer-progress {
    syntax: '<number>';
    inherits: true;
    initial-value: 0;
  }

  .side-drawer-shell {
    --drawer-width: var(--desktop-drawer-width);
    --side-drawer-progress: 0;
    position: relative;
    width: calc(var(--drawer-width) * var(--side-drawer-progress));
    flex: 0 0 calc(var(--drawer-width) * var(--side-drawer-progress));
    transition: --side-drawer-progress 0.2s ease;
  }

  .side-drawer-shell.side-drawer-open {
    --side-drawer-progress: 1;
  }

  .side-drawer-shell.side-drawer-narrow {
    --drawer-width: 90vw;
  }

  .side-drawer {
    position: relative;
    width: var(--drawer-width);
    min-height: 100%;
    padding-top: 4rem;
    background-color: var(--look-page-card);
    box-shadow: 2px 0 5px rgba(0, 0, 0, 0.1);
    transition: transform 0.2s ease;
  }

  .drawer-enter-from,
  .drawer-leave-to {
    transform: translateX(-100%);
  }

  .hamburger-button-container {
    position: absolute;
    z-index: 1;
    top: 0;
    left: max(
      0px,
      var(--drawer-width) * var(--side-drawer-progress) - 25px - 2rem
    );
    padding: 1rem;
    display: flex;
  }

  .hamburger-button {
    display: block;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }

  .hamburger-button:hover,
  .hamburger-button:focus {
    background-color: unset;
  }

  .hamburger-button:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 4px;
  }

  .hamburger-line {
    display: block;
    width: 25px;
    height: 3px;
    background-color: var(--look-page-text);
    border-radius: 2px;
    margin: 4px 0;
    transition:
      transform 0.2s ease,
      opacity 0.2s ease;
  }

  .side-drawer-open .hamburger-line:first-child {
    transform: translateY(7px) rotate(45deg);
  }

  .side-drawer-open .hamburger-line:nth-child(2) {
    opacity: 0;
  }

  .side-drawer-open .hamburger-line:last-child {
    transform: translateY(-7px) rotate(-45deg);
  }

  @media (max-width: 768px) {
    .side-drawer-shell,
    .side-drawer-shell.side-drawer-open {
      width: 0;
      flex-basis: 0;
    }

    .side-drawer {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 1;
    }

    .hamburger-button-container {
      z-index: 2;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .side-drawer-shell,
    .side-drawer,
    .hamburger-button-container,
    .hamburger-line {
      transition: none;
    }
  }
</style>

<style>
  .side-drawer-container {
    display: flex;
    min-height: 60vh;
  }

  .side-drawer-companion-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    flex: 1;
    min-height: 0;
    padding: 1rem 4rem;
    text-align: center;
    container-type: inline-size;
  }

  @media (max-width: 768px) {
    .side-drawer-companion-content {
      padding: 1rem 1rem;
    }
  }

  .side-button-container {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    padding: 1rem;
    gap: 1rem;
    width: stretch;
    width: -moz-available;
    width: -webkit-fill-available;
  }

  .side-button-container > a,
  .side-button-container > button,
  .side-button-container > a > button {
    width: stretch;
    width: -moz-available;
    width: -webkit-fill-available;
  }
</style>
