<template>
  <div class="header-container">
    <h2>Setup Guides</h2>
    <BackButton fallback="/dashboard" />
  </div>
  <Paginator
    v-model="page"
    @page-change="fetchInstructions"
    :item-count="instructions.data?.count || 0"
    :disabled="instructions.loading"
  >
    <template v-if="!instructions.loading">
      <template v-if="!instructions.errored">
        <ListView v-if="instructions.data && instructions.data.count > 0">
          <ListItem
            v-for="instruction in instructions.data.items"
            :key="instruction.id"
            :title="instruction.name"
            @interact="
              () => router.push(`/dashboard/setup-guide?id=${instruction.id}`)
            "
          >
            <ListColumn>
              {{ instruction.name }}
            </ListColumn>
            <ListColumn>
              {{ instruction.description }}
            </ListColumn>
          </ListItem>
        </ListView>
        <div v-else class="no-content-container">
          <h1>There isn't anything here yet...</h1>
          <h2>
            The developers are either lazy or accidentally deleted the database
          </h2>
        </div>
      </template>
      <template v-else>
        <h1>Something went wrong.</h1>
        <button @click="fetchInstructions">Try again</button>
      </template>
    </template>
    <LoadingMessage spinner v-else />
  </Paginator>
</template>

<script lang="ts" setup>
  // Vue Components
  import BackButton from '&/BackButton.vue';
  import ListView from '&/ListView.vue';
  import ListItem from '&/ListItem.vue';
  import ListColumn from '&/ListColumn.vue';
  import LoadingMessage from '&/LoadingMessage.vue';
  import Paginator from '&/Paginator.vue';

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  import { instructionsStore } from '$/user-space/instructions.js';
  import { toastStore } from '$/toast.js';

  // External Modules
  import { ref, onMounted } from 'vue';
  import { useRouter } from 'vue-router';

  const instructions = instructionsStore(),
    toast = toastStore(),
    router = useRouter(),
    page = ref(0);

  async function fetchInstructions() {
    window.scrollTo(0, 0);
    try {
      await instructions.getInstructions(page.value);
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  onMounted(() => fetchInstructions());
</script>

<style scoped>
  .list-view {
    width: stretch;
    padding: 0 5rem;
  }

  @media (max-width: 768px) {
    .list-view {
      padding: 0 1rem;
    }
  }

  .list-item {
    cursor: pointer;
    padding: 1rem 0;
    overflow: hidden;
    transition: background var(--theme-switch-time) ease;
  }

  .list-item:hover,
  .list-item:focus-visible {
    background: var(--look-page-card);
  }

  .header-container {
    text-align: center;
  }
</style>
