<template>
  <div class="side-drawer-container">
    <SideDrawer ref="drawer" hidden-by-default>
      <div class="side-button-container">
        <button @click="createDomainModal!.show()" :disabled="domains.loading">
          Create Domain
        </button>
        <button
          class="dangerous"
          @click="bulkDeleteDomainModal!.show()"
          v-if="selected.length > 0"
        >
          Delete Selected
        </button>
      </div>
    </SideDrawer>
    <div class="side-drawer-companion-content">
      <Paginator
        v-model="page"
        @page-change="fetchDomains"
        :item-count="domains.data?.count || 0"
        :disabled="domains.loading"
      >
        <template v-if="!domains.loading">
          <template v-if="!domains.errored">
            <ListView
              v-if="domains.data && domains.data.count > 0"
              grow
              padding
            >
              <ListItem
                v-for="domain in domains.data.items"
                :key="domain.id"
                @interact="onDomainClick(domain)"
              >
                <ListColumn fit-content dont-pass-click>
                  <Checkmark
                    :checked="selected.includes(domain.id)"
                    @change="toggleSelection(domain.id)"
                  />
                </ListColumn>
                <ListColumn class="domain-name">{{ domain.id }}</ListColumn>
                <ListColumn class="domain-allows-subdomains">
                  {{ domain.subdomains ? 'Yes subdomains' : 'No subdomains' }}
                </ListColumn>
                <ListColumn fit-content dont-pass-click>
                  <span
                    class="list-button-container"
                    @click.stop="selectAndAskDelete(domain.id)"
                    tabindex="0"
                  >
                    <span class="list-button delete dangerous" />
                  </span>
                </ListColumn>
              </ListItem>
            </ListView>
          </template>
          <template v-else>
            <h1>Something went wrong.</h1>
            <button @click="fetchDomains">Try again</button>
          </template>
        </template>
        <LoadingMessage v-else spinner />
      </Paginator>
    </div>
  </div>
  <ConfirmModal
    ref="bulkDeleteDomainModal"
    title="Are you sure?"
    :disabled="domains.loading"
    @submit="deleteDomains"
  >
    <p>Are you sure you want to delete these {{ selected.length }} domains?</p>
    <p>
      All users using them will have their domain selection reset to default.
    </p>
  </ConfirmModal>
  <ConfirmModal
    ref="manageDomainModal"
    title="Manage Domain"
    :disabled="domains.loading"
    deny-button="Close"
    confirm-button="Delete"
    @submit="showDeleteModal"
  >
    <Code inline :raw-text="domains.selectedDomain!.id" />
    <p>
      Created at:
      <Code
        inline
        :raw-text="toDateString(new Date(domains.selectedDomain!.createdAt))"
      />
    </p>
    <p>
      Last updated at:
      <Code
        inline
        :raw-text="toDateString(new Date(domains.selectedDomain!.updatedAt))"
      />
    </p>
    <p>
      This domain currently does{{
        domains.selectedDomain!.subdomains ? ' ' : ' not '
      }}allow subdomains to be used.
    </p>
    <button
      v-if="domains.selectedDomain!.subdomains"
      @click="disableSubdomains"
    >
      Disable Subdomains
    </button>
    <button v-else @click="enableSubdomains">Enable Subdomains</button>
  </ConfirmModal>
  <ConfirmModal
    ref="deleteDomainModal"
    title="Are you sure?"
    :disabled="domains.loading"
    @submit="deleteDomain"
  >
    <p
      >Are you sure you want to delete
      <Code inline :raw-text="domains.selectedDomain!.id" />?</p
    >
    <p>All users using it will have their domain selection reset to default.</p>
  </ConfirmModal>
  <FormModal
    ref="createDomainModal"
    title="Create Domain"
    :disabled="domains.loading"
    @cancel="createDomainModal!.hide()"
    @submit="createDomain"
  >
    <input
      type="text"
      name="id"
      placeholder="Domain"
      required
      :disabled="domains.loading"
    />
    <Switch name="subdomains" :disabled="domains.loading"
      >Allow Subdomains</Switch
    >
  </FormModal>
</template>

<script lang="ts" setup>
  // Vue Components
  import Code from '&/Code.vue';
  import Checkmark from '&/Checkmark.vue';
  import ConfirmModal from '&/ConfirmModal.vue';
  import FormModal from '&/FormModal.vue';
  import LoadingMessage from '&/LoadingMessage.vue';
  import ListView from '&/ListView.vue';
  import ListItem from '&/ListItem.vue';
  import ListColumn from '&/ListColumn.vue';
  import Paginator from '&/Paginator.vue';
  import SideDrawer from '&/SideDrawer.vue';
  import Switch from '&/Switch.vue';

  // In-House Modules
  import Cumulonimbus from 'cumulonimbus-wrapper';
  import toDateString from '#/toDateString.js';

  // Store Modules
  import { domainsStore } from '$/staff-space/domains.js';
  import { toastStore } from '$/toast.js';

  // External Modules
  import { ref, onMounted } from 'vue';

  const toast = toastStore(),
    domains = domainsStore(),
    selected = ref<string[]>([]),
    page = ref(0),
    manageDomainModal = ref<InstanceType<typeof ConfirmModal>>(),
    bulkDeleteDomainModal = ref<InstanceType<typeof ConfirmModal>>(),
    deleteDomainModal = ref<InstanceType<typeof ConfirmModal>>(),
    createDomainModal = ref<InstanceType<typeof FormModal>>();

  async function fetchDomains(): Promise<void> {
    window.scrollTo(0, 0);
    try {
      await domains.getDomains(page.value);
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  async function selectAndAskDelete(domainId: string) {
    deleteDomainModal.value!.show();
    await domains.getDomain(domainId);
  }

  function toggleSelection(domainId: string): void {
    if (selected.value.includes(domainId)) {
      selected.value = selected.value.filter((d) => d !== domainId);
    } else {
      selected.value.push(domainId);
    }
  }

  async function onDomainClick(
    domain: Pick<Cumulonimbus.Data.Domain, 'id' | 'subdomains'>,
  ): Promise<void> {
    try {
      if (await domains.getDomain(domain.id)) manageDomainModal.value!.show();
    } catch (error) {
      console.error(error);
      toast.clientError();
    }
  }

  async function deselectBulk() {
    bulkDeleteDomainModal.value!.hide();
    selected.value = [];
  }

  async function deselect() {
    await deleteDomainModal.value!.hide();
    domains.selectedDomain = null;
  }

  async function deleteDomain(choice: boolean): Promise<void> {
    if (!choice) {
      await deselect();
      return;
    }
    try {
      const status = await domains.deleteDomain(domains.selectedDomain!.id);
      if (status) {
        toast.show('Domain deleted.');
        await fetchDomains();
      }
      deselect();
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  async function deleteDomains(choice: boolean) {
    if (!choice) {
      await deselectBulk();
      return;
    }
    try {
      const status = await domains.deleteDomains(selected.value);
      if (status >= 0) {
        toast.show(`Deleted ${status} domains.`);
        deselectBulk();
        await fetchDomains();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  async function enableSubdomains(): Promise<void> {
    try {
      const status = await domains.enableSubdomains(domains.selectedDomain!.id);
      if (status) {
        toast.show('Domain updated.');
        await fetchDomains();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  async function disableSubdomains(): Promise<void> {
    try {
      const status = await domains.disableSubdomains(
        domains.selectedDomain!.id,
      );
      if (status) {
        toast.show('Domain updated.');
        await fetchDomains();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  onMounted(fetchDomains);

  async function showDeleteModal(choice: boolean) {
    await manageDomainModal.value!.hide();
    if (!choice) return;
    await deleteDomainModal.value!.show();
  }

  async function createDomain(data: { id: string; subdomains: boolean }) {
    try {
      const status = await domains.createDomain(data.id, data.subdomains);
      if (status) {
        toast.show('Domain created.');
        createDomainModal.value!.hide();
        await fetchDomains();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }
</script>

<style scoped>
  :deep(.domain-name) {
    min-width: 0;
  }

  span.list-button.delete {
    background-color: var(--look-dangerous-text);
    mask: url('!/images/close.svg') center / contain no-repeat;
  }

  @media (max-width: 768px) {
    :deep(.domain-allows-subdomains) {
      display: none;
    }
  }
</style>
