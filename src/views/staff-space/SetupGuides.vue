<template>
  <div class="side-drawer-container">
    <SideDrawer>
      <div class="side-button-container">
        <button
          @click="createInstructionModal!.show()"
          :disabled="instructions.loading"
        >
          Create Setup Guide
        </button>
        <button
          class="dangerous"
          @click="bulkDeleteInstructionModal!.show()"
          v-if="selected.length > 0"
        >
          Delete Selected
        </button>
      </div>
    </SideDrawer>
    <div class="side-drawer-companion-content">
      <Paginator
        v-model="page"
        :item-count="instructions.data?.count || 0"
        @page-change="fetchInstructions"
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
                  () => router.push(`/staff/setup-guide?id=${instruction.id}`)
                "
              >
                <ListColumn fit-content dont-pass-click>
                  <Checkmark
                    :checked="selected.includes(instruction.id)"
                    @change="toggleSelection(instruction.id)"
                  />
                </ListColumn>
                <ListColumn>
                  {{ instruction.name }}
                </ListColumn>
                <ListColumn>
                  {{ instruction.description }}
                </ListColumn>
                <ListColumn fit-content dont-pass-click>
                  <div
                    class="list-button-container"
                    @click.stop="selectAndAskDelete(instruction.id)"
                    tabindex="0"
                  >
                    <span class="list-button delete dangerous" />
                  </div>
                </ListColumn>
              </ListItem>
            </ListView>
            <div v-else class="no-content-container">
              <h1>There are no instructions.</h1>
              <h2>You should probably fix that.</h2>
              <button @click="createInstructionModal!.show()">Create</button>
            </div>
          </template>
          <div class="no-content-container" v-else>
            <h1>Something went wrong.</h1>
            <button @click="fetchInstructions">Retry</button>
          </div>
        </template>

        <LoadingMessage spinner v-else />
      </Paginator>
    </div>
  </div>
  <ConfirmModal
    ref="bulkDeleteInstructionModal"
    @submit="bulkDeleteInstructions"
  >
    <h1>
      Are you sure you want to delete these {{ selected.length }} selected
      instructions?
    </h1>
    <p>This action cannot be undone.</p>
  </ConfirmModal>
  <ConfirmModal
    ref="manageInstructionModal"
    title="Manage Instruction"
    @submit="manageInstruction"
    deny-button="Close"
    confirm-button="Edit"
  >
    <template v-if="selectedInstruction">
      <Code inline :raw-text="selectedInstruction.name" />
      <p>{{ selectedInstruction.description }}</p>
    </template>
    <LoadingMessage spinner v-else />
  </ConfirmModal>
  <FormModal
    ref="createInstructionModal"
    title="Create Instruction"
    @submit="createInstruction"
    :disabled="instructions.loading"
  >
    <input
      type="text"
      placeholder="Name"
      name="name"
      autocomplete="off"
      required
      :disabled="instructions.loading"
    />
    <textarea
      name="description"
      placeholder="Description"
      autocomplete="off"
      :disabled="instructions.loading"
      required
    />
  </FormModal>
</template>

<script lang="ts" setup>
  // Vue Components
  import Code from '&/Code.vue';
  import Checkmark from '&/Checkmark.vue';
  import ConfirmModal from '&/ConfirmModal.vue';
  import FormModal from '&/FormModal.vue';
  import ListView from '&/ListView.vue';
  import ListItem from '&/ListItem.vue';
  import ListColumn from '&/ListColumn.vue';
  import LoadingMessage from '&/LoadingMessage.vue';
  import Paginator from '&/Paginator.vue';
  import SideDrawer from '&/SideDrawer.vue';

  // In-House Modules
  import Cumulonimbus from 'cumulonimbus-wrapper';

  // Store Modules
  import { instructionsStore } from '$/staff-space/instructions.js';
  import { toastStore } from '$/toast.js';

  // External Modules
  import { ref, onMounted } from 'vue';
  import { useRouter } from 'vue-router';

  const router = useRouter(),
    toast = toastStore(),
    instructions = instructionsStore(),
    selected = ref<string[]>([]),
    page = ref(0),
    manageInstructionModal = ref<InstanceType<typeof ConfirmModal>>(),
    bulkDeleteInstructionModal = ref<InstanceType<typeof ConfirmModal>>(),
    createInstructionModal = ref<InstanceType<typeof FormModal>>(),
    selectedInstruction = ref<Pick<
      Cumulonimbus.Data.Instruction,
      'id' | 'name' | 'description'
    > | null>(null);

  async function fetchInstructions() {
    window.scrollTo(0, 0);
    try {
      await instructions.getInstructions(page.value);
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  onMounted(fetchInstructions);

  function toggleSelection(id: string) {
    if (selected.value.includes(id)) {
      selected.value = selected.value.filter((selectedId) => selectedId !== id);
    } else {
      selected.value.push(id);
    }
  }

  function selectAndAskDelete(id: string) {
    if (!selected.value.includes(id)) {
      selected.value = [id];
    }
    bulkDeleteInstructionModal.value!.show();
  }

  async function bulkDeleteInstructions(choice: boolean) {
    if (!choice) {
      bulkDeleteInstructionModal.value!.hide();
      return;
    }
    try {
      const result = await instructions.deleteInstructions(selected.value);
      if (result) {
        toast.show(`Deleted ${result} instruction${result === 1 ? '' : 's'}.`);
        selected.value = [];
        fetchInstructions();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    } finally {
      bulkDeleteInstructionModal.value!.hide();
    }
  }

  async function manageInstruction(choice: boolean) {
    await manageInstructionModal.value!.hide();
    if (!choice) {
      selectedInstruction.value = null;
      return;
    }
    await router.push(`/staff/setup-guide?id=${selectedInstruction.value!.id}`);
  }

  async function createInstruction(data: {
    name: string;
    description: string;
  }) {
    try {
      const result = await instructions.createInstruction(
        data.name,
        data.description,
      );
      if (result) {
        await fetchInstructions();
        await createInstructionModal.value!.hide();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }
</script>

<style scoped>
  span.list-button.delete {
    background-color: var(--look-dangerous-text);
    mask: url('!/images/close.svg') center / contain no-repeat;
  }
</style>
