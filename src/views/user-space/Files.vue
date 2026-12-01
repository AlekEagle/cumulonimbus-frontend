<template>
  <div class="header-container">
    <h2>Your Files</h2>
    <BackButton fallback="/dashboard" />
    <template v-if="selected.length > 0">
      <br />
      <button @click="displayModal" v-if="!files.loading">
        Delete Selected
      </button>
    </template>
  </div>
  <Paginator
    v-model="page"
    @page-change="fetchFiles"
    :item-count="files.data?.count || 0"
    :disabled="files.loading"
  >
    <template v-if="!files.loading">
      <template v-if="!files.errored">
        <template v-if="files.data && files.data.count > 0">
          <div
            v-if="!displayPref.prefersListViews"
            class="file-content-box-container"
          >
            <FileContentBox
              v-for="file in files.data.items"
              :file="file"
              v-model="selected"
            />
          </div>
          <ListView v-else>
            <ListItem
              v-for="file in files.data.items"
              :key="file.id"
              @interact="() => router.push(`/dashboard/file?id=${file.id}`)"
            >
              <ListColumn fit-content dont-pass-click>
                <Checkmark
                  :checked="selected.includes(file.id)"
                  @change="toggleSelection(file.id)"
                />
              </ListColumn>
              <ListColumn class="can-be-long">
                {{ file.name ?? file.id }}
              </ListColumn>
              <ListColumn no-wrap class="file-id">
                <Code inline :raw-text="file.id" />
              </ListColumn>
              <ListColumn fit-content dont-pass-click>
                <span
                  class="list-button-container"
                  @click="() => openInNewTab(file.id)"
                  tabindex="0"
                >
                  <span class="list-button open-in-new-tab" />
                </span>
              </ListColumn>
              <ListColumn fit-content dont-pass-click>
                <span
                  class="list-button-container"
                  @click="() => selectAndAskDelete(file.id)"
                  tabindex="0"
                >
                  <span class="list-button delete" />
                </span>
              </ListColumn>
            </ListItem>
          </ListView>
        </template>
        <div v-else class="no-content-container">
          <h1>There isn't anything here yet...</h1>
          <h2>Go try uploading a file!</h2>
          <RouterLink to="/dashboard/upload">
            <button>Upload</button>
          </RouterLink>
        </div>
      </template>
      <div class="no-content-container" v-else>
        <h1>Something went wrong.</h1>
        <button @click="fetchFiles">Retry</button>
      </div>
    </template>
    <LoadingMessage spinner v-else />
  </Paginator>
  <ConfirmModal
    ref="confirmModal"
    title="Are you sure?"
    @submit="deleteSelected"
    :disabled="files.loading"
  >
    <p>Are you sure you want to delete these {{ selected.length }} files?</p>
    <p>They will be lost forever! (A long time!)</p>
  </ConfirmModal>
  <FullscreenLoadingMessage ref="fullscreenLoadingMessage" />
</template>

<script lang="ts" setup>
  // Vue Components
  import BackButton from '&/BackButton.vue';
  import Checkmark from '&/Checkmark.vue';
  import Code from '&/Code.vue';
  import ConfirmModal from '&/ConfirmModal.vue';
  import FileContentBox from '&/FileContentBox.vue';
  import FullscreenLoadingMessage from '&/FullscreenLoadingMessage.vue';
  import ListView from '&/ListView.vue';
  import ListItem from '&/ListItem.vue';
  import ListColumn from '&/ListColumn.vue';
  import LoadingMessage from '&/LoadingMessage.vue';
  import Paginator from '&/Paginator.vue';

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  import { displayPrefStore } from '$/displayPref.js';
  import { filesStore } from '$/user-space/files.js';
  import { toastStore } from '$/toast.js';

  // External Modules
  import { ref, onMounted } from 'vue';
  import { useRouter } from 'vue-router';

  const files = filesStore(),
    displayPref = displayPrefStore(),
    page = ref(0),
    router = useRouter(),
    toast = toastStore(),
    selecting = ref(false),
    selected = ref<string[]>([]),
    confirmModal = ref<InstanceType<typeof ConfirmModal>>(),
    fullscreenLoadingMessage =
      ref<InstanceType<typeof FullscreenLoadingMessage>>();

  async function fetchFiles() {
    window.scrollTo(0, 0);
    try {
      await files.getFiles(page.value);
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  onMounted(fetchFiles);

  function toggleSelection(fileId: string) {
    const index = selected.value.indexOf(fileId);
    if (index === -1) {
      selected.value.push(fileId);
    } else {
      selected.value.splice(index, 1);
    }
  }

  function openInNewTab(fileId: string) {
    window.open(`${__CDN_BASE_URL__}/${fileId}`, '_blank');
  }

  function selectAndAskDelete(fileId: string) {
    toggleSelection(fileId);
    displayModal();
  }

  function displayModal() {
    if (selected.value.length > 0) {
      confirmModal.value!.show();
    } else {
      toast.show('You must select at least one file to delete.');
    }
  }

  async function deleteSelected(choice: boolean) {
    if (!choice) {
      selected.value = [];
      selecting.value = false;
      confirmModal.value!.hide();
      return;
    }
    try {
      fullscreenLoadingMessage.value!.show();
      const status = await files.deleteFiles(selected.value);
      if (status >= 0) {
        toast.show(`Deleted ${status} file${status === 1 ? '' : 's'}.`);
        selected.value = [];
        selecting.value = false;
        await fetchFiles();
        fullscreenLoadingMessage.value!.hide();
        await confirmModal.value!.hide();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }
</script>

<style scoped>
  .header-container {
    text-align: center;
  }

  .list-view {
    width: stretch;
    padding: 0 1rem;
  }

  @media (min-width: 768px) {
    .list-view {
      padding: 0 5rem;
    }
  }

  .can-be-long {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @media (max-width: 32rem) {
    :deep(.file-id) {
      display: none;
    }
  }

  .list-item {
    cursor: pointer;
    overflow: hidden;
    transition: background var(--theme-switch-time) ease;
  }

  .list-item:hover,
  .list-item:focus-visible {
    background: var(--look-page-card);
  }

  span.list-button-container {
    display: inline-flex;
    transition: filter var(--theme-switch-time) ease;
  }

  span.list-button-container:hover,
  span.list-button-container:focus-within {
    filter: drop-shadow(0 0 5px var(--look-page-text));
  }

  span.list-button {
    display: inline-block;
    width: 24px;
    height: 24px;
    background-color: var(--look-page-text);
    transition: background-color var(--theme-switch-time) ease;
    cursor: pointer;
  }

  span.list-button.open-in-new-tab {
    mask: url('!/images/newtab.svg') center / contain no-repeat;
  }

  span.list-button.delete {
    background-color: var(--look-dangerous-text);
    mask: url('!/images/close.svg') center / contain no-repeat;
  }
</style>
