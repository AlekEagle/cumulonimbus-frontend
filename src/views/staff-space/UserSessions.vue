<template>
  <div class="side-drawer-container">
    <SideDrawer ref="drawer" hidden-by-default>
      <div class="side-button-container">
        <button
          class="dangerous"
          @click="confirmDeleteModal?.show()"
          v-if="selected.length > 0"
        >
          Delete Selected
        </button>
        <button class="dangerous" @click="deleteAllSessionsModal?.show()">
          Sign User Out Everywhere
        </button>
      </div>
    </SideDrawer>
    <div class="side-drawer-companion-content">
      <Paginator
        v-model="page"
        @page-change="fetchSessions"
        :item-count="sessions.data?.count || 0"
        :disabled="sessions.loading"
      >
        <template v-if="!sessions.loading">
          <template v-if="!sessions.errored">
            <ListView
              v-if="sessions.data && sessions.data.count > 0"
              grow
              padding
            >
              <ListItem
                v-for="session in sessions.data.items"
                :key="session.id"
                :title="session.name"
                @click="onSessionClick(session)"
              >
                <ListColumn fit-content dont-pass-click>
                  <Checkmark
                    :checked="selected.includes(session.id + '')"
                    @change="toggleSelection(session.id)"
                  />
                </ListColumn>
                <ListColumn class="session-name">{{ session.name }}</ListColumn>
                <ListColumn no-wrap no-ellipsis class="session-id">
                  <Code inline :raw-text="session.id" />
                </ListColumn>
                <ListColumn fit-content dont-pass-click>
                  <span
                    class="list-button-container"
                    @click.stop="selectAndAskDelete(session.id)"
                    tabindex="0"
                  >
                    <span class="list-button delete dangerous" />
                  </span>
                </ListColumn>
              </ListItem>
            </ListView>
            <div v-else class="no-content-container">
              <h1>No active sessions found.</h1>
            </div>
          </template>
          <template v-else>
            <h1>Something went wrong.</h1>
            <button @click="fetchSessions">Try again</button>
          </template>
        </template>
        <template v-else>
          <LoadingMessage spinner />
        </template>
      </Paginator>
    </div>
  </div>
  <ConfirmModal
    ref="confirmDeleteModal"
    title="Are you sure?"
    @submit="onDeleteSessionsChoice"
  >
    <p>Are you sure you want to delete these {{ selected.length }} sessions?</p>
    <p>They will have to be signed back in!</p>
  </ConfirmModal>
  <ConfirmModal
    ref="manageSessionModal"
    :title="
      sessions.selectedSession ? sessions.selectedSession.name : 'Loading...'
    "
    @submit="onManageSessionChoice"
    :confirm-button="'Delete'"
  >
    <template v-if="!!sessions.selectedSession">
      <span class="sb-code-label">
        <p>Created:</p>
        <Code
          inline
          :raw-text="toDateString(new Date(sessions.selectedSession.createdAt))"
        />
      </span>
      <span class="sb-code-label">
        <p>Expires:</p>
        <Code
          inline
          :raw-text="toDateString(new Date(sessions.selectedSession.exp))"
        />
      </span>
      <span class="sb-code-label">
        <p>Used:</p>
        <Code inline :raw-text="sessions.selectedSessionFuzzyUsedAt" />
      </span>
      <p v-if="!sessions.selectedSessionPermissions">
        <strong>This session is a standard browser session.</strong>
      </p>
      <template v-else>
        <p>
          <strong>Permissions:</strong>
        </p>
        <Code
          inline
          :raw-text="sessions.selectedSessionPermissions.join(', ')"
        />
        <br />
      </template>
      <p>If you delete this session, they will have to sign back in.</p>
      <button @click="startRenameSession">Rename this session</button>
    </template>
    <LoadingMessage spinner v-else />
  </ConfirmModal>
  <FormModal
    ref="renameSessionModal"
    title="Rename Session"
    @submit="onRenameSession"
    :disabled="sessions.loading"
    confirm-button="Rename"
  >
    <p
      >Enter a new name for
      <Code
        inline
        :raw-text="
          sessions.selectedSession
            ? sessions.selectedSession.name
            : 'Loading...'
        "
      />
    </p>
    <input
      type="text"
      name="name"
      required
      maxlength="255"
      placeholder="New Session Name"
      :disabled="sessions.loading"
    />
  </FormModal>
</template>

<script lang="ts" setup>
  // Vue Components
  import Checkmark from '&/Checkmark.vue';
  import Code from '&/Code.vue';
  import ConfirmModal from '&/ConfirmModal.vue';
  import FormModal from '&/FormModal.vue';
  import LoadingMessage from '&/LoadingMessage.vue';
  import ListView from '&/ListView.vue';
  import ListItem from '&/ListItem.vue';
  import ListColumn from '&/ListColumn.vue';
  import Paginator from '&/Paginator.vue';
  import SideDrawer from '&/SideDrawer.vue';

  // In-House Modules
  import Cumulonimbus from 'cumulonimbus-wrapper';
  import useBackWithFallback from '#/useBackWithFallback.js';
  import defaultErrorHandler from '#/defaultErrorHandler.js';
  import toDateString from '#/toDateString.js';

  // Store Modules
  import { sessionsStore } from '$/staff-space/sessions.js';
  import { toastStore } from '$/toast.js';
  import { userStore } from '$/user.js';

  // External Modules
  import { ref, onMounted } from 'vue';
  import { useRouter } from 'vue-router';

  const router = useRouter(),
    sessions = sessionsStore(),
    user = userStore(),
    toast = toastStore(),
    backWithFallback = useBackWithFallback(),
    selected = ref<string[]>([]),
    confirmDeleteModal = ref<InstanceType<typeof ConfirmModal>>(),
    manageSessionModal = ref<InstanceType<typeof ConfirmModal>>(),
    renameSessionModal = ref<InstanceType<typeof FormModal>>(),
    page = ref(0),
    deleteAllSessionsModal = ref<InstanceType<typeof ConfirmModal>>();

  async function fetchSessions() {
    window.scrollTo(0, 0);
    try {
      await sessions.getSessions(page.value);
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  function toggleSelection(sessionId: string) {
    if (selected.value.includes(sessionId)) {
      selected.value = selected.value.filter((id) => id !== sessionId);
    } else {
      selected.value.push(sessionId);
    }
  }

  async function selectAndAskDelete(sessionId: string) {
    manageSessionModal.value!.show();
    await sessions.getSession(sessionId + '');
  }

  async function onSessionClick(
    session: Pick<Cumulonimbus.Data.Session, 'id' | 'name'>,
  ) {
    manageSessionModal.value!.show();
    await sessions.getSession(session.id + '');
  }

  onMounted(initPage);

  async function initPage() {
    try {
      sessions.owner = (
        await user.client!.getUser(router.currentRoute.value.query.id as string)
      ).result;
    } catch (e) {
      if (e instanceof Cumulonimbus.ResponseError) {
        const handled = await defaultErrorHandler(e, router);
        if (!handled) {
          switch (e.code) {
            case 'INVALID_USER_ERROR':
              toast.show('This user does not exist.');
              backWithFallback('/staff/users', true);
          }
        }
      } else {
        console.error(e);
        toast.genericError();
      }
    }
    fetchSessions();
  }

  async function startRenameSession() {
    await manageSessionModal.value!.hide();
    await renameSessionModal.value!.show();
  }

  async function onRenameSession(data: { name: string }) {
    try {
      const status = await sessions.renameSession(
        sessions.selectedSession!.id + '',
        data.name,
      );
      if (status) {
        toast.show('Session renamed.');
        await fetchSessions();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
    await renameSessionModal.value!.hide();
  }

  async function onManageSessionChoice(choice: boolean) {
    if (choice) {
      const status = await sessions.deleteSession(
        sessions.selectedSession!.id + '',
      );
      if (status) {
        sessions.selectedSession = null;
        toast.show('Session deleted.');
        await fetchSessions();
      }
    }
    await manageSessionModal.value!.hide();
  }

  async function onDeleteSessionsChoice(choice: boolean) {
    if (!choice) {
      await confirmDeleteModal.value!.hide();
      selected.value = [];
      return;
    }
    try {
      const status = await sessions.deleteSessions(selected.value);
      if (status) {
        if (selected.value.includes(user.account?.session.id + '')) {
          await user.logout();
        } else {
          selected.value = [];
          toast.show(`Deleted ${status} sessions.`);
          await confirmDeleteModal.value!.hide();
          await fetchSessions();
        }
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }
</script>

<style scoped>
  .modal-content h2 {
    margin: 0 0 0.5rem 0;
    font-weight: bolder;
  }

  span.list-button.delete {
    background-color: var(--look-dangerous-text);
    mask: url('!/images/close.svg') center / contain no-repeat;
  }

  @media (max-width: 768px) {
    :deep(.session-id) {
      display: none;
    }
  }
</style>
