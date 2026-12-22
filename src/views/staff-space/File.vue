<template>
  <div class="side-drawer-container">
    <SideDrawer>
      <div class="side-button-container">
        <a :href="fileUrl" @click.prevent="openInNewTab">
          <button
            title="Open it in a new tab!"
            :disabled="file.loading || file.errored"
          >
            Open
          </button>
        </a>
        <button
          title="Share"
          @click="onShare(false)"
          :disabled="file.loading || file.errored"
        >
          Share
        </button>
        <button
          title="Download the file!"
          @click="download"
          :disabled="file.loading || file.errored"
        >
          Download
        </button>
        <button
          class="dangerous"
          title="Delete the file permanently."
          @click="deleteFileModal!.show()"
          :disabled="file.loading || file.errored"
        >
          Delete
        </button>
      </div>
    </SideDrawer>
    <div class="side-drawer-companion-content">
      <template v-if="!file.loading">
        <template v-if="!file.errored">
          <template v-if="file.data">
            <div class="container-container">
              <InfoBoxView>
                <InfoBoxLine label="Filename:">
                  <template #buttons>
                    <button
                      aria-label="Edit Filename"
                      @click="renameFileModal!.show()"
                    >
                      rename
                    </button>
                  </template>
                  <template #default>
                    <Code inline :raw-text="filename" />
                  </template>
                </InfoBoxLine>
                <InfoBoxLine label="File ID:">
                  <template #buttons>
                    <button
                      aria-label="Edit the file's extension"
                      @click="editFileExtensionModal!.show()"
                    >
                      edit extension
                    </button>
                    <button
                      aria-label="Copy the file's URL"
                      @click="onShare(true)"
                    >
                      copy url
                    </button>
                  </template>
                  <template #default>
                    <Code inline :raw-text="file.data!.id" />
                  </template>
                </InfoBoxLine>
                <InfoBoxLine label="File Size:">
                  <template #default>
                    <Code inline :raw-text="size(file.data!.size)" />
                  </template>
                </InfoBoxLine>
                <InfoBoxLine label="Uploaded:">
                  <template #default>
                    <Code
                      inline
                      :raw-text="toDateString(new Date(file.data!.createdAt))"
                    />
                  </template>
                </InfoBoxLine>
                <InfoBoxLine
                  v-if="file.data!.createdAt !== file.data!.updatedAt"
                  label="Last Modified:"
                >
                  <template #default>
                    <Code
                      inline
                      :raw-text="toDateString(new Date(file.data!.updatedAt))"
                    />
                  </template>
                </InfoBoxLine>
                <InfoBoxLine label="Uploader:">
                  <template #buttons>
                    <button
                      aria-label="View Uploader Profile"
                      @click="
                        router.push(`/staff/user?id=${file.uploader?.id}`)
                      "
                    >
                      view profile
                    </button>
                  </template>
                  <template #default>
                    <Code inline :raw-text="file.uploader?.username" />
                  </template>
                </InfoBoxLine>
              </InfoBoxView>
            </div>
          </template>
          <LoadingMessage spinner v-else />
        </template>
        <div v-else>
          <h1>Something went wrong.</h1>
          <button @click="fetchFile">Retry</button>
        </div>
      </template>
      <LoadingMessage spinner v-else />
    </div>
  </div>
  <ConfirmModal
    ref="deleteFileModal"
    @submit="deleteFile"
    title="Are you sure?"
  >
    <p>Are you sure you want to delete this file?</p>
    <p>
      <Code inline :raw-text="file.data!.id" /> will be lost forever! (A long
      time!)
    </p>
  </ConfirmModal>
  <FormModal ref="renameFileModal" @submit="renameFile" title="Rename File">
    <p>
      Give the file a new name so you can recognize it easier, or leave it blank
      to reset it.
    </p>
    <strong
      >This does not affect the name the file is saved as, it will forever be
      <Code inline :raw-text="file.data!.id"
    /></strong>
    <br />
    <input
      type="text"
      :placeholder="file.data!.id"
      :value="file.data!.name ?? ''"
      name="filename"
    />
    <template #after-form>
      <div class="modal-footer">
        <button @click="deleteFilename" v-if="file.data?.name">
          Clear Name
        </button>
      </div>
    </template>
  </FormModal>
  <FormModal
    ref="editFileExtensionModal"
    @submit="editFileExtension"
    title="Edit File Extension"
  >
    <p>
      If Cumulonimbus chose the wrong file extension, you can change it here.
    </p>
    <strong>
      This will not affect the file's contents. Any links using the old
      extension will break and you will have to share the new one.
    </strong>
    <br />
    <div class="file-extension-container">
      <p @click="extensionInput!.focus()">{{ idNoExtension }}.</p>
      <input
        type="text"
        placeholder="extension"
        :value="idExtension"
        name="extension"
        ref="extensionInput"
        required
      />
    </div>
  </FormModal>
  <FullscreenLoadingMessage ref="fullscreenProgress">
    <h1>Downloading {{ filename }}...</h1>
    <ProgressBar :progress="progress" />
  </FullscreenLoadingMessage>
</template>

<script lang="ts" setup>
  // Vue Components
  import Code from '&/Code.vue';
  import ConfirmModal from '&/ConfirmModal.vue';
  import FormModal from '&/FormModal.vue';
  import FullscreenLoadingMessage from '&/FullscreenLoadingMessage.vue';
  import InfoBoxLine from '&/InfoBoxLine.vue';
  import InfoBoxView from '&/InfoBoxView.vue';
  import LoadingMessage from '&/LoadingMessage.vue';
  import ProgressBar from '&/ProgressBar.vue';
  import SideDrawer from '&/SideDrawer.vue';

  // In-House Modules
  import useBackWithFallback from '#/useBackWithFallback.js';
  import downloadBlob from '#/downloadBlob.js';
  import fetchWithProgress from '#/fetchWithProgress.js';
  import size from '#/size.js';
  import toDateString from '#/toDateString.js';

  // Store Modules
  import { fileStore } from '$/staff-space/file.js';
  import { filesStore } from '$/staff-space/files.js';
  import { toastStore } from '$/toast.js';
  import { userStore } from '$/user.js';

  // External Modules
  import { ref, onMounted, computed, watch } from 'vue';
  import { useClipboard, useShare } from '@vueuse/core';
  import { useRouter } from 'vue-router';

  const toast = toastStore(),
    user = userStore(),
    file = fileStore(),
    files = filesStore(),
    router = useRouter(),
    backWithFallback = useBackWithFallback(),
    fileUrl = computed(() => {
      if (file.data) return `${__CDN_BASE_URL__}/${file.data.id}`;
    }),
    filename = computed(() => {
      if (file.data) return file.data.name ?? file.data.id;
      return '';
    }),
    idNoExtension = computed(() => {
      if (file.data) return file.data.id.split('.')[0];
      return '';
    }),
    idExtension = computed(() => {
      if (file.data) return file.data.id.split('.').slice(1).join('.');
      return '';
    }),
    deleteFileModal = ref<InstanceType<typeof ConfirmModal>>(),
    renameFileModal = ref<InstanceType<typeof FormModal>>(),
    editFileExtensionModal = ref<InstanceType<typeof FormModal>>(),
    extensionInput = ref<HTMLInputElement>(),
    fullscreenProgress = ref<InstanceType<typeof FullscreenLoadingMessage>>(),
    progress = ref(0),
    { isSupported: clipboardIsSupported, copy } = useClipboard(),
    { share, isSupported: shareIsSupported } = useShare();

  async function fetchFile() {
    try {
      await file.getFile(router.currentRoute.value.query.id as string);
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  onMounted(fetchFile);

  function openInNewTab() {
    if (file.loading || file.errored) return;
    if (file.data) {
      window.open(`${__CDN_BASE_URL__}/${file.data.id}`, '_blank');
    }
  }

  async function renameFile(data: { filename: string }) {
    try {
      const status = await file.editFilename(data.filename);
      if (status) {
        toast.show('File renamed.');
        await files.getFiles(files.page);
        await renameFileModal.value!.hide();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  async function deleteFilename() {
    try {
      const status = await file.deleteFilename();
      if (status) {
        toast.show('Removed filename.');
        await files.getFiles(files.page);
        await renameFileModal.value!.hide();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  async function editFileExtension(data: { extension: string }) {
    try {
      const status = await file.editFileExtension(data.extension);
      if (status) {
        toast.show('File extension edited.');
        await files.getFiles(files.page);
        await router.replace({
          query: {
            id: file.data?.id,
          },
        });
        await editFileExtensionModal.value!.hide();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  async function deleteFile(choice: boolean) {
    if (!choice) {
      deleteFileModal.value!.hide();
      return;
    }
    try {
      const status = await file.deleteFile();
      if (status) {
        toast.show('File deleted.');
        await deleteFileModal.value!.hide();
        await files.getFiles(files.page);
        await backWithFallback('/staff/files', true);
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function onShare(forceClipboard: boolean) {
    if (shareIsSupported && !forceClipboard) {
      await share({
        title: 'Cumulonimbus',
        text: 'Check out this file on Cumulonimbus, an open-source cloud hosting platform!',
        url: `https://${user.domain}/${file.data!.id}`,
      });
    } else {
      if (clipboardIsSupported) {
        await copy(`https://${user.domain}/${file.data!.id}`);
        toast.show('Copied to clipboard.');
      } else {
        toast.show('Clipboard not supported.');
      }
    }
  }

  async function download() {
    if (file.data) {
      fullscreenProgress.value!.show();
      try {
        const { progress: downloadProgress, download } = fetchWithProgress(
          fileUrl.value!,
        );
        const stopWatch = watch(downloadProgress, (value) => {
          progress.value = value;
        });
        const { body, response } = await download();
        if (!response.ok) {
          switch (response.status) {
            case 404:
              toast.show('File has been deleted.');
              await files.getFiles(files.page);
              await backWithFallback('/staff/files', true);
              break;
            default:
              toast.show('Failed to download file.');
              break;
          }
        } else {
          downloadBlob(body, filename.value);
          stopWatch();
        }
        stopWatch();
      } finally {
        await fullscreenProgress.value!.hide();
        progress.value = 0;
      }
    }
  }
</script>

<style>
  .file-extension-container {
    padding: 0;
    width: fit-content;
    border-radius: 10px;
    border: 1px solid var(--ui-border);
    background-color: var(--ui-background);
    transition:
      background-color 0.25s,
      border 0.25s;
    margin: 10px auto 0;
    display: inline-flex;
    flex-direction: row;
    flex-wrap: nowrap;
    justify-content: center;
    align-items: baseline;
  }

  .file-extension-container:hover:not(.disabled),
  .file-extension-container:focus-within:not(.disabled) {
    background-color: var(--ui-background-hover);
    border: 1px solid var(--ui-border-hover);
  }

  .file-extension-container.disabled {
    cursor: not-allowed;
    border: 1px solid var(--ui-border-disabled);
    background-color: var(--ui-background-disabled);
  }

  .file-extension-container p {
    margin: 0;
    padding-left: 10px;
    font-weight: 600;
    font-family: var(--font-heading);
  }

  .file-extension-container input {
    padding: 10px 10px 10px 0;
    margin: 0;
    width: 10ch;
    text-align: left;
    border: none;
    background-color: transparent;
  }

  .file-extension-container input:focus,
  .file-extension-container input:hover {
    border: none;
    background-color: transparent;
  }
</style>
