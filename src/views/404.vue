<template>
  <div class="marquee-container">
    <Marquee clone class="marquee">
      <p class="marquee-text">ACTIVE CONSTRUCTION AHEAD</p>
    </Marquee>
  </div>
  <div class="progress-container">
    <h1>Building your page, this might take a while...</h1>
    <p>Trust me, its gonna be really funny when it's done!</p>
    <ProgressBar :decimal-places="decimalPlaces" :progress="progress" />
  </div>
</template>

<script lang="ts" setup>
  // Vue Components
  import Marquee from '&/Marquee.vue';
  import ProgressBar from '&/ProgressBar.vue';

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  import { toastStore, ToastType } from '$/toast.js';

  // External Modules
  import { ref, computed, onMounted, onBeforeUnmount } from 'vue';

  const toast = toastStore();

  const progress = ref(0),
    interval = ref<ReturnType<typeof setInterval> | null>(null),
    decimalPlaces = computed(() => {
      if (progress.value < 75) return 0;
      if (progress.value < 90) return 1;
      return 2;
    });

  onMounted(() => {
    interval.value = setInterval(() => {
      if (progress.value < 98.99) {
        progress.value += (99 - progress.value) * 0.002;
      } else {
        progress.value = 99;
        clearInterval(interval.value!);
        toast.show(
          'Error 418, page spontaneously turned into a teapot!',
          ToastType.ERROR,
          20e3,
        );
      }
    }, 100);
  });

  onBeforeUnmount(() => {
    if (interval.value) clearInterval(interval.value);
  });
</script>

<style>
  .marquee-container {
    padding: 1em 0;
    background: repeating-linear-gradient(
      45deg,
      #806000,
      #806000 10px,
      black 10px,
      black 20px
    );
  }

  .marquee {
    width: stretch;
    width: -moz-available;
    width: -webkit-fill-available;
  }

  .marquee-text {
    margin: 0 0.5em;
    color: white;
    font-weight: bold;
  }

  .progress-container {
    margin: 2em 0;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
</style>
