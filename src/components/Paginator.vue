<template>
  <p class="page-indicator" v-text="pageIndicatorText" />
  <div class="paginator-controls paginator-controls-top">
    <button @click="prevPage" :disabled="0 >= page || disabled"> Prev </button>
    <input
      type="number"
      inputmode="numeric"
      :value="pageCount"
      min="0"
      :max="displayMax"
      :disabled="disabled"
      @change="onInputChange"
      @input="validateInput"
    />
    <button @click="nextPage" :disabled="maxPage <= page || disabled">
      Next
    </button>
  </div>
  <slot>
    <h1>Some idiot forgot to put something in the slot</h1>

    <h2>This is a paginator component.</h2>

    <p
      >We're on page {{ pageCount.toLocaleString() }} of
      {{ displayMax.toLocaleString() }}</p
    >
  </slot>

  <div class="paginator-controls paginator-controls-bottom">
    <button @click="prevPage" :disabled="0 >= page || disabled"> Prev </button>
    <input
      type="number"
      inputmode="numeric"
      :value="pageCount"
      min="0"
      :max="displayMax"
      step="1"
      :disabled="disabled"
      @change="onInputChange"
      @input="validateInput"
    />
    <button @click="nextPage" :disabled="maxPage <= page || disabled">
      Next
    </button>
  </div>
  <p class="page-indicator" v-text="pageIndicatorText" />
</template>

<script lang="ts" setup>
  // Vue Components
  // No Vue Components to import here.

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  import { displayPrefStore } from '$/displayPref.js';

  // External Modules
  import { onMounted, computed, watchEffect } from 'vue';
  import { useRouter } from 'vue-router';

  const page = defineModel({
    type: Number,
    required: true,
  });

  const emit = defineEmits(['pageChange']);
  const {
    itemCount = 0,
    disabled,
    pageOverride,
  } = defineProps<{
    itemCount?: number;
    disabled?: boolean;
    pageOverride?: number;
  }>();

  const router = useRouter(),
    displayPref = displayPrefStore(),
    pageCount = computed(() => page.value + 1),
    maxPage = computed(() => {
      if (pageOverride) return pageOverride - 1;
      let a = Math.ceil(itemCount / displayPref.itemsPerPage) - 1;
      if (isNaN(a)) return 0;
      else return a;
    }),
    displayMax = computed(() => (maxPage.value < 0 ? 1 : maxPage.value + 1)),
    pageIndicatorText = computed(
      () =>
        `Page ${pageCount.value.toLocaleString()} of ${displayMax.value.toLocaleString()} (${itemCount.toLocaleString()} item${
          itemCount === 1 ? '' : 's'
        })`,
    );

  function prevPage() {
    page.value--;
    emit('pageChange');
  }

  function nextPage() {
    page.value++;
    emit('pageChange');
  }

  function onInputChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.value === '') {
      input.value = page.value + 1 + '';
      return;
    }
    if (Number(input.value) <= 1) {
      page.value = 0;
    } else if (Number(input.value) >= maxPage.value + 1) {
      page.value = maxPage.value;
    } else {
      page.value = Number(input.value) - 1;
    }
    input.blur();
    emit('pageChange');
  }

  watchEffect(() => {
    updateQuery(page.value);
  });

  onMounted(() => {
    if (router.currentRoute.value.query.page) {
      page.value = Number(router.currentRoute.value.query.page) - 1;
      // Watch doesn't trigger because the value is the same, so we need to manually update the query.
      if (page.value === 0) {
        updateQuery(0);
      }
    }
  });

  async function updateQuery(p: number) {
    router.replace({
      query: {
        ...router.currentRoute.value.query,
        page: p === 0 ? undefined : p + 1,
      },
      // If hash is present, keep it
      hash: router.currentRoute.value.hash,
    });
  }

  function validateInput(event: Event) {
    event.preventDefault();
    const input = event.target as HTMLInputElement;
    if (input.value === '') return;
    if (Number(input.value) < 1) {
      input.value = '1';
    } else if (Number(input.value) > displayMax.value + 1) {
      input.value = displayMax.value + '';
    }
  }
</script>

<style>
  .page-indicator {
    text-align: center;
    margin: 5px 0;
  }

  .paginator-controls {
    width: fit-content;
    margin: 0 auto;
  }

  .paginator-controls input {
    width: calc(3ch + 3rem);
    margin: 0 0.5ch;
    text-align: center;
  }

  .paginator-controls.paginator-controls-top {
    margin-bottom: 5px;
  }

  .paginator-controls.paginator-controls-bottom {
    margin-top: 5px;
  }
</style>
