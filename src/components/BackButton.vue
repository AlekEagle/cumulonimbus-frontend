<template>
  <a
    :href="displayLink"
    @click.prevent.="navigate"
    tabindex="-1"
    class="link-button"
  >
    <button
      :title="title"
      class="back-button"
      :disabled="props.disabled"
      tabindex="0"
    >
      <span v-if="!props.noArrow" class="back-arrow">
        <span><span /></span>
      </span>
      <span v-if="!props.noText" v-text="props.text" />
    </button>
  </a>
</template>

<script lang="ts" setup>
  // Vue Components
  // No Vue Components to import here.

  // In-House Modules
  import useBackWithFallback from '#/useBackWithFallback.js';

  // Store Modules
  // No Store Modules to import here.

  // External Modules
  import { computed } from 'vue';

  const backWithFallback = useBackWithFallback();

  const props = defineProps({
      title: {
        type: String,
        default: 'Back',
      },
      fallback: {
        type: String,
        default: '/',
      },
      noArrow: {
        type: Boolean,
        default: false,
      },
      noText: {
        type: Boolean,
        default: false,
      },
      text: {
        type: String,
        default: 'Back',
      },
      disabled: {
        type: Boolean,
        default: false,
      },
    }),
    displayLink = computed(() =>
      props.disabled
        ? 'about:blank'
        : window.history.state.back || props.fallback,
    );

  async function navigate() {
    if (props.disabled) return;
    await backWithFallback(props.fallback, true);
  }
</script>

<style scoped>
  @property --arrow-color {
    syntax: '<color>';
    inherits: true;
    initial-value: white;
  }
  @property --emboldening {
    syntax: '<length>';
    inherits: true;
    initial-value: 0px;
  }
  @property --scaling-factor {
    syntax: '<number>';
    inherits: true;
    initial-value: 1;
  }

  .back-arrow {
    --arrow-color: var(--look-button-text);
    --arrow-size: 16px;
    --scaling-factor: 4;
    --emboldening: 2px;
    position: relative;
    display: inline-block;
    width: var(--arrow-size);
    height: var(--arrow-size);
    rotate: 270deg;
    transition: --arrow-color var(--theme-switch-time) ease;
  }

  /* draws big, adds the shadow, then shrinks back down */
  .back-arrow > span {
    position: absolute;
    left: 50%;
    top: 50%;
    width: calc(var(--arrow-size) * var(--scaling-factor));
    height: calc(var(--arrow-size) * var(--scaling-factor));
    translate: -50% -50%;
    scale: calc(1 / var(--scaling-factor));
    filter: drop-shadow(var(--emboldening) 0 0 var(--arrow-color))
      drop-shadow(calc(var(--emboldening) * -1) 0 0 var(--arrow-color))
      drop-shadow(0 var(--emboldening) 0 var(--arrow-color))
      drop-shadow(0 calc(var(--emboldening) * -1) 0 var(--arrow-color));
  }

  /* the masked arrow itself */
  .back-arrow > span > span {
    display: block;
    width: 100%;
    height: 100%;
    background-color: var(--arrow-color);
    mask: url('!/images/arrow.svg') center / contain no-repeat;
  }
</style>
