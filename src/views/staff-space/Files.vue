<template>
  <div class="side-drawer-container">
    <SideDrawer ref="drawer" hidden-by-default>
      <div class="side-button-container">
        <button
          class="dangerous"
          @click="displayModal"
          v-if="selected.length > 0"
        >
          Delete Selected
        </button>
      </div>
    </SideDrawer>
    <div class="side-drawer-companion-content">
      <Paginator
        v-model="page"
        @page-change="fetchFiles"
        :item-count="files.data ? files.data.count : 0"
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
                  to-staff
                />
              </div>
              <ListView v-else grow padding>
                <ListItem
                  v-for="file in files.data.items"
                  :key="file.id"
                  @interact="() => router.push(`/staff/file?id=${file.id}`)"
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
                      <span class="list-button delete dangerous" />
                    </span>
                  </ListColumn>
                </ListItem>
              </ListView>
            </template>
          </template>
          <div class="no-content-container" v-else>
            <h1>Something went wrong.</h1>
            <button @click="fetchFiles">Retry</button>
          </div>
        </template>
        <LoadingMessage v-else spinner />
      </Paginator>
    </div>
  </div>
  <ConfirmModal
    ref="confirmModal"
    title="Are you sure?"
    @submit="deleteSelected"
  >
    <p>Are you sure you want to delete these {{ selected.length }} files?</p>
    <p>They will be lost forever! (A long time!)</p>
  </ConfirmModal>
</template>

<script lang="ts" setup>
  // Vue Components
  import ConfirmModal from '&/ConfirmModal.vue';
  import FileContentBox from '&/FileContentBox.vue';
  import ListView from '&/ListView.vue';
  import ListItem from '&/ListItem.vue';
  import ListColumn from '&/ListColumn.vue';
  import LoadingMessage from '&/LoadingMessage.vue';
  import Paginator from '&/Paginator.vue';
  import SideDrawer from '&/SideDrawer.vue';

  // In-House Modules
  import Cumulonimbus from 'cumulonimbus-wrapper';
  import useBackWithFallback from '#/useBackWithFallback.js';
  import defaultErrorHandler from '#/defaultErrorHandler.js';

  // Store Modules
  import { displayPrefStore } from '$/displayPref.js';
  import { filesStore } from '$/staff-space/files.js';
  import { toastStore } from '$/toast.js';
  import { userStore } from '$/user.js';

  // External Modules
  import { ref, onMounted, watch } from 'vue';
  import { useRouter } from 'vue-router';

  const router = useRouter(),
    files = filesStore(),
    user = userStore(),
    toast = toastStore(),
    displayPref = displayPrefStore(),
    backWithFallback = useBackWithFallback(),
    selected = ref<string[]>([]),
    page = ref(0),
    drawer = ref<InstanceType<typeof SideDrawer>>(),
    confirmModal = ref<InstanceType<typeof ConfirmModal>>();

  onMounted(initPage);

  watch(
    () => selected.value.length,
    (count) => {
      if (drawer.value?.isNarrow) return;
      if (count > 0) {
        drawer.value?.open();
      } else {
        drawer.value?.close();
      }
    },
  );

  async function initPage() {
    if (
      files.data &&
      page.value === files.page &&
      (!files.selectedUser ||
        files.selectedUser.id === router.currentRoute.value.query.user)
    )
      return;
    if (router.currentRoute.value.query.user) {
      try {
        files.selectedUser = (
          await user.client!.getUser(
            router.currentRoute.value.query.user as string,
          )
        ).result;
      } catch (e) {
        if (e instanceof Cumulonimbus.ResponseError) {
          const handled = await defaultErrorHandler(e, router);
          if (!handled) {
            switch (e.code) {
              case 'INVALID_USER_ERROR':
                toast.show('This user does not exist.');
                backWithFallback('/staff/users');
            }
          }
        } else {
          console.error(e);
          toast.clientError();
        }
      }
    } else {
      files.selectedUser = null;
    }
    fetchFiles();
  }

  function openInNewTab(fileId: string) {
    window.open(`${__CDN_BASE_URL__}/${fileId}`, '_blank');
  }

  function toggleSelection(fileId: string) {
    const index = selected.value.indexOf(fileId);
    if (index === -1) {
      selected.value.push(fileId);
    } else {
      selected.value.splice(index, 1);
    }
  }

  function selectAndAskDelete(fileId: string) {
    toggleSelection(fileId);
    displayModal();
  }

  async function fetchFiles() {
    window.scrollTo(0, 0);
    try {
      await files.getFiles(page.value);
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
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
      confirmModal.value!.hide();
    }
    try {
      const status = await files.deleteFiles(selected.value);
      if (status >= 0) {
        selected.value = [];
        confirmModal.value!.hide();
        fetchFiles();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }
</script>
