<template>
  <div class="side-drawer-container">
    <SideDrawer ref="drawer" hidden-by-default>
      <div class="side-button-container">
        <button
          class="dangerous"
          v-if="selected.length > 0"
          @click="confirmModal!.show()"
          title="Deleted selected users."
        >
          Delete Selected
        </button>
      </div>
    </SideDrawer>
    <div class="side-drawer-companion-content">
      <Paginator
        v-model="page"
        @page-change="fetchUsers"
        :item-count="users.data?.count || 0"
        :disabled="users.loading"
      >
        <template v-if="!users.loading">
          <template v-if="!users.errored">
            <ListView v-if="users.data && users.data.count > 0" grow padding>
              <ListItem
                v-for="user in users.data.items"
                :key="user.id"
                :title="user.username"
                @interact="onUserClick(user)"
              >
                <ListColumn fit-content dont-pass-click>
                  <Checkmark
                    :checked="selected.includes(user.id)"
                    @change="toggleSelection(user.id)"
                  />
                </ListColumn>
                <ListColumn class="user-name">{{ user.username }}</ListColumn>
                <ListColumn no-wrap no-ellipsis class="user-id">
                  <Code inline :raw-text="user.id" />
                </ListColumn>
                <ListColumn fit-content dont-pass-click>
                  <span
                    class="list-button-container"
                    @click.stop="selectAndAskDelete(user.id)"
                    tabindex="0"
                  >
                    <span class="list-button delete dangerous" />
                  </span>
                </ListColumn>
              </ListItem>
            </ListView>
            <div v-else class="no-content-container">
              <h1>how</h1>
            </div>
          </template>
          <template v-else>
            <h1>Something went wrong.</h1>
            <button @click="fetchUsers">Retry</button>
          </template>
        </template>
        <LoadingMessage v-else spinner />
      </Paginator>
    </div>
  </div>
  <FormModal
    ref="confirmModal"
    title="Are you sure?"
    @submit="deleteSelected"
    :disabled="users.loading"
  >
    <p>
      Are you sure you want to initiate the deletion of the selected users?
    </p>
    <p>Once initiated, the deletion process cannot be undone.</p>
    <p>
      The selected users will be notified via email once the deletion process is
      complete.
    </p>
    <br />
    <input
      type="password"
      placeholder="Your Password"
      name="password"
      required
      autocomplete="off"
      :disabled="users.loading"
    />
  </FormModal>
</template>

<script lang="ts" setup>
  // Vue Components
  import Checkmark from '&/Checkmark.vue';
  import Code from '&/Code.vue';
  import FormModal from '&/FormModal.vue';
  import ListColumn from '&/ListColumn.vue';
  import ListItem from '&/ListItem.vue';
  import ListView from '&/ListView.vue';
  import LoadingMessage from '&/LoadingMessage.vue';
  import Paginator from '&/Paginator.vue';
  import SideDrawer from '&/SideDrawer.vue';

  // In-House Modules
  import Cumulonimbus from 'cumulonimbus-wrapper';

  // Store Modules
  import { toastStore } from '$/toast.js';
  import { usersStore } from '$/staff-space/users.js';

  // External Modules
  import { ref, onMounted } from 'vue';
  import { useRouter } from 'vue-router';

  const users = usersStore(),
    router = useRouter(),
    page = ref(0),
    toast = toastStore(),
    selected = ref<string[]>([]),
    drawer = ref<InstanceType<typeof SideDrawer>>(),
    confirmModal = ref<InstanceType<typeof FormModal>>();

  onMounted(() => {
    // Only fetch users on no data or non-matching page number
    if (!users.data || users.page !== page.value) fetchUsers();
  });

  function toggleSelection(userId: string) {
    if (selected.value.includes(userId)) {
      selected.value = selected.value.filter((id) => id !== userId);
    } else {
      selected.value.push(userId);
    }
    if (selected.value.length > 0 && !drawer.value?.isNarrow) {
      drawer.value?.open();
    } else if (!drawer.value?.isNarrow) {
      drawer.value?.close();
    }
  }

  async function onUserClick(
    user: Pick<Cumulonimbus.Data.User, 'id' | 'username'>,
  ) {
    router.push({
      path: '/staff/user',
      query: {
        id: user.id,
      },
    });
  }

  async function selectAndAskDelete(userId: string) {
    selected.value = [userId];
    confirmModal.value!.show();
  }

  async function fetchUsers() {
    window.scrollTo(0, 0);
    try {
      await users.getUsers(page.value);
    } catch (error) {
      console.error(error);
      toast.clientError();
    }
  }

  async function deleteSelected({ password }: { password: string }) {
    try {
      const res = await users.deleteUsers(selected.value, password);
      if (res > -1) {
        toast.show(`Deleted ${res} users.`);
        selected.value = [];
        confirmModal.value!.hide();
        fetchUsers();
      }
    } catch (error) {
      console.error(error);
      toast.clientError();
    }
  }
</script>

<style scoped>
  :deep(.user-name) {
    min-width: 0;
  }

  span.list-button.delete {
    background-color: var(--look-dangerous-text);
    mask: url('!/images/close.svg') center / contain no-repeat;
  }

  @media (max-width: 768px) {
    :deep(.user-id) {
      display: none;
    }
  }
</style>
