<template>
  <Paginator
    v-model="page"
    @page-change="fetchInstructions"
    :item-count="instructions.data?.count || 0"
    :disabled="instructions.loading"
  >
    <template v-if="!instructions.loading">
      <template v-if="!instructions.errored">
        <ListView
          v-if="instructions.data && instructions.data.count > 0"
          grow
          padding
        >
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

  onMounted(() => {
    if (!instructions.data || page.value !== instructions.page)
      fetchInstructions();
  });
</script>

<style scoped>
  .list-item {
    padding: 1rem 0;
  }
</style>
