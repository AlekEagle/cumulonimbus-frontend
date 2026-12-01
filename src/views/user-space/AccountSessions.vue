<template>
  <div class="side-drawer-container">
    <SideDrawer>
      <div class="side-button-container">
        <BackButton fallback="/dashboard/account" />
        <button @click="registerSessionModal?.show()">
          Create Scoped Session
        </button>
        <button @click="confirmDeleteModal?.show()" v-if="selected.length > 0">
          Delete Selected
        </button>
      </div>
    </SideDrawer>
    <div class="side-drawer-companion-content">
      <h2>Your Active Sessions</h2>
      <Paginator
        v-model="page"
        @page-change="fetchSessions"
        :item-count="sessions.data?.count || 0"
        :disabled="sessions.loading"
      >
        <template v-if="!sessions.loading">
          <template v-if="!sessions.errored">
            <ListView v-if="sessions.data && sessions.data.count > 0">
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
                <ListColumn
                  :class="[
                    'session-name',
                    {
                      'current-session':
                        session.id === user.account?.session.id,
                    },
                  ]"
                  >{{ session.name }}</ListColumn
                >
                <ListColumn no-wrap class="session-id">
                  <Code inline :raw-text="session.id" />
                </ListColumn>
                <ListColumn fit-content dont-pass-click>
                  <span
                    class="list-button delete"
                    @click.stop="selectAndAskDelete(session.id)"
                  />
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
    :disabled="sessions.loading"
  >
    <p>Are you sure you want to delete these {{ selected.length }} sessions?</p>
    <p>They will have to be logged back in!</p>
  </ConfirmModal>
  <ConfirmModal
    ref="manageSessionModal"
    :title="selectedSession ? selectedSession.name : 'Loading...'"
    @submit="onManageSessionChoice"
    :disabled="sessions.loading"
    deny-button="Close"
    confirm-button="Delete"
  >
    <template v-if="!!selectedSession">
      <p v-if="selectedSession!.id === user.account?.session.id">
        <strong> This is your current session. </strong>
      </p>
      <span class="sb-code-label">
        <p>Created:</p>
        <Code
          inline
          :raw-text="toDateString(new Date(selectedSession.createdAt))"
        />
      </span>
      <span class="sb-code-label">
        <p>Expires:</p>
        <Code inline :raw-text="toDateString(new Date(selectedSession.exp))" />
      </span>
      <span class="sb-code-label">
        <p>Used:</p>
        <Code inline :raw-text="selectedSessionFuzzyUsedAt" />
      </span>
      <p v-if="!selectedSessionPermissions">
        <strong>This session is a standard browser session.</strong>
      </p>
      <template v-else>
        <p>
          <strong>Permissions:</strong>
        </p>
        <code v-text="selectedSessionPermissions.join('\n')" />
        <br />
      </template>
      <button @click="startRenameSession">Rename this Session</button>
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
    <p>
      Enter a new name for
      <code v-text="selectedSession ? selectedSession.name : ''" />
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
  <FullscreenLoadingMessage ref="fullscreenLoadingMessage" />

  <FormModal
    ref="registerSessionModal"
    title="Create Scoped Session"
    @submit="registerSession"
    :disabled="sessions.loading"
    confirm-button="Create"
  >
    <p>
      Create a scoped session to be used for automated tasks or other purposes.
      <br />
      Scoped sessions are limited in their permissions.
    </p>
    <p>
      <strong>Session Name:</strong>
    </p>
    <input
      type="text"
      name="name"
      required
      placeholder="Session Name"
      :disabled="sessions.loading"
    />
    <p><strong>Available Permissions:</strong></p>
    <Switch
      class="indent-0"
      name="ALL"
      title="Giving a session all permissions can be dangerous."
      ref="allPermissionsSwitch"
    >
      All
    </Switch>
    <Switch
      class="indent-1"
      name="UPLOAD_FILE"
      title="Grants a session the ability to upload files."
      :disabled="allPermissionsSwitch?.checked"
    >
      Upload Files
    </Switch>
    <Switch
      class="indent-1"
      name="SECOND_FACTOR_READ"
      title="Grants a session read access to second factors."
      :disabled="allPermissionsSwitch?.checked"
    >
      Read Second Factors
    </Switch>
    <Switch
      class="indent-1"
      name="account"
      ref="accountSwitch"
      title="Grants a session read and write access to account details."
      :disabled="allPermissionsSwitch?.checked"
    >
      Account
    </Switch>
    <Switch
      class="indent-2"
      name="ACCOUNT_READ"
      title="Grants a session read access to account details."
      :disabled="allPermissionsSwitch?.checked || accountSwitch?.checked"
    >
      Read
    </Switch>
    <Switch
      class="indent-2"
      name="ACCOUNT_MODIFY"
      title="Grants a session write access to account details."
      :disabled="allPermissionsSwitch?.checked || accountSwitch?.checked"
    >
      Write
    </Switch>
    <Switch
      class="indent-1"
      name="session"
      ref="sessionsSwitch"
      title="Grants a session read and write access to sessions."
      :disabled="allPermissionsSwitch?.checked"
    >
      Sessions
    </Switch>
    <Switch
      class="indent-2"
      name="SESSION_READ"
      title="Grants a session read access to sessions."
      :disabled="allPermissionsSwitch?.checked || sessionsSwitch?.checked"
    >
      Read
    </Switch>
    <Switch
      class="indent-2"
      name="SESSION_MODIFY"
      title="Grants a session write access to sessions."
      :disabled="allPermissionsSwitch?.checked || sessionsSwitch?.checked"
    >
      Write
    </Switch>
    <Switch
      class="indent-1"
      name="file"
      ref="filesSwitch"
      title="Grants a session read and write access to files."
      :disabled="allPermissionsSwitch?.checked"
    >
      Files
    </Switch>
    <Switch
      class="indent-2"
      name="FILE_READ"
      title="Grants a session read access to files."
      :disabled="allPermissionsSwitch?.checked || filesSwitch?.checked"
    >
      Read
    </Switch>
    <Switch
      class="indent-2"
      name="FILE_MODIFY"
      title="Grants a session write access to files."
      :disabled="allPermissionsSwitch?.checked || filesSwitch?.checked"
    >
      Write
    </Switch>
    <template v-if="user.account?.user.staff">
      <Separator />
      <p><strong>Staff Permissions:</strong></p>
      <Switch
        class="indent-1"
        name="staff"
        ref="staffSwitch"
        title="Grants a session read and write access to all staff features."
        :disabled="allPermissionsSwitch?.checked"
      >
        All
      </Switch>
      <Switch
        class="indent-2"
        name="staff-accounts"
        ref="staffAccountSwitch"
        title="Grants a session read and write access to other user accounts."
        :disabled="allPermissionsSwitch?.checked || staffSwitch?.checked"
      >
        Account
      </Switch>
      <Switch
        class="indent-3"
        name="STAFF_READ_ACCOUNTS"
        title="Grants a session read access to other user accounts."
        :disabled="
          allPermissionsSwitch?.checked ||
          staffSwitch?.checked ||
          staffAccountSwitch?.checked
        "
      >
        Read
      </Switch>
      <Switch
        class="indent-3"
        name="STAFF_MODIFY_ACCOUNTS"
        title="Grants a session write access to other user accounts."
        :disabled="
          allPermissionsSwitch?.checked ||
          staffSwitch?.checked ||
          staffAccountSwitch?.checked
        "
      >
        Write
      </Switch>
      <Switch
        class="indent-2"
        name="staff-sessions"
        ref="staffSessionsSwitch"
        title="Grants a session read and write access to other user sessions."
        :disabled="allPermissionsSwitch?.checked || staffSwitch?.checked"
      >
        Sessions
      </Switch>
      <Switch
        class="indent-3"
        name="STAFF_READ_SESSIONS"
        title="Grants a session read access to other user sessions."
        :disabled="
          allPermissionsSwitch?.checked ||
          staffSwitch?.checked ||
          staffSessionsSwitch?.checked
        "
      >
        Read
      </Switch>
      <Switch
        class="indent-3"
        name="STAFF_MODIFY_SESSIONS"
        title="Grants a session write access to other user sessions."
        :disabled="
          allPermissionsSwitch?.checked ||
          staffSwitch?.checked ||
          staffSessionsSwitch?.checked
        "
      >
        Write
      </Switch>
      <Switch
        class="indent-2"
        name="staff-files"
        ref="staffFilesSwitch"
        title="Grants a session read
      and write access to other user files."
        :disabled="allPermissionsSwitch?.checked || staffSwitch?.checked"
      >
        Files
      </Switch>
      <Switch
        class="indent-3"
        name="STAFF_READ_FILES"
        title="Grants a session read access to other user files."
        :disabled="
          allPermissionsSwitch?.checked ||
          staffSwitch?.checked ||
          staffFilesSwitch?.checked
        "
      >
        Read
      </Switch>
      <Switch
        class="indent-3"
        name="STAFF_MODIFY_FILES"
        title="Grants a session write access to other user files."
        :disabled="
          allPermissionsSwitch?.checked ||
          staffSwitch?.checked ||
          staffFilesSwitch?.checked
        "
      >
        Write
      </Switch>
      <Switch
        class="indent-2"
        name="staff-second-factors"
        ref="staffSecondFactorsSwitch"
        title="Grants a session read and write access to other user second factors."
        :disabled="allPermissionsSwitch?.checked || staffSwitch?.checked"
      >
        Second Factors
      </Switch>
      <Switch
        class="indent-3"
        name="STAFF_READ_SECOND_FACTORS"
        title="Grants a session read access to other user second factors."
        :disabled="
          allPermissionsSwitch?.checked ||
          staffSwitch?.checked ||
          staffSecondFactorsSwitch?.checked
        "
      >
        Read
      </Switch>
      <Switch
        class="indent-3"
        name="STAFF_MODIFY_SECOND_FACTORS"
        title="Grants a session write access to other user second factors."
        :disabled="
          allPermissionsSwitch?.checked ||
          staffSwitch?.checked ||
          staffSecondFactorsSwitch?.checked
        "
      >
        Write
      </Switch>
      <Switch
        class="indent-2"
        name="STAFF_MODIFY_DOMAINS"
        title="Grants a session write access to domains."
        :disabled="allPermissionsSwitch?.checked || staffSwitch?.checked"
      >
        Domains
      </Switch>
      <Switch
        class="indent-2"
        name="STAFF_MODIFY_INSTRUCTIONS"
        title="Grants a session write access to instructions."
        :disabled="allPermissionsSwitch?.checked || staffSwitch?.checked"
      >
        Instructions
      </Switch>
      <Switch
        class="indent-2"
        name="STAFF_MODIFY_KILLSWITCHES"
        title="Grants a session write access to killswitches."
        :disabled="allPermissionsSwitch?.checked || staffSwitch?.checked"
      >
        Killswitches
      </Switch>
      <Switch
        class="indent-2"
        name="STAFF_MODIFY_LOGLEVEL"
        title="Grants a session write access to the log level."
        :disabled="allPermissionsSwitch?.checked || staffSwitch?.checked"
      >
        Log Level
      </Switch>
    </template>
    <Separator />
    <Switch
      class="indent-0"
      name="short-lived"
      checked
      title="Short-lived sessions are automatically deleted after 24 hours, otherwise they last 10 years."
    >
      Short-Lived
    </Switch>
    <p><strong>Your Password:</strong></p>
    <input
      type="text"
      hidden
      autocomplete="username"
      :value="user.account?.user.username"
    />
    <input
      type="password"
      autocomplete="current-password"
      placeholder="Password"
      required
      name="password"
      :disabled="sessions.loading"
    />
  </FormModal>
  <Modal title="Scoped Session Token" ref="scopedSessionTokenModal">
    <p>
      Your scoped session token is:
      <Code allow-wrapping :raw-text="createdScopedSessionToken!" />
    </p>
    <p>
      <strong>Keep this token safe!</strong>
    </p>
    <template #footer>
      <button @click="scopedSessionTokenModal?.hide()">Close</button>
      <button
        @click="copyScopedSessionToken()"
        v-text="copied ? 'Copied!' : 'Copy'"
      />
    </template>
  </Modal>
</template>

<script lang="ts" setup>
  // Vue Components
  import BackButton from '&/BackButton.vue';
  import Checkmark from '&/Checkmark.vue';
  import Code from '&/Code.vue';
  import ConfirmModal from '&/ConfirmModal.vue';
  import FormModal from '&/FormModal.vue';
  import FullscreenLoadingMessage from '&/FullscreenLoadingMessage.vue';
  import LoadingMessage from '&/LoadingMessage.vue';
  import ListView from '&/ListView.vue';
  import ListItem from '&/ListItem.vue';
  import ListColumn from '&/ListColumn.vue';
  import Paginator from '&/Paginator.vue';
  import SelectableContentBox from '&/SelectableContentBox.vue';
  import SideDrawer from '&/SideDrawer.vue';
  import SkeletonContentBoxes from '&/SkeletonContentBoxes.vue';
  import Switch from '&/Switch.vue';
  import Separator from '&/Separator.vue';
  import Modal from '&/Modal.vue';

  // In-House Modules
  import Cumulonimbus from 'cumulonimbus-wrapper';
  import infoIcon from '!/images/info.svg';
  import toDateString from '#/toDateString.js';
  import { useFuzzyTimeString } from '#/time.js';
  import toLogin from '#/toLogin.js';

  // Store Modules
  import { sessionsStore } from '$/user-space/sessions.js';
  import { toastStore } from '$/toast.js';
  import { userStore } from '$/user.js';

  // External Modules
  import { ref, onMounted, computed } from 'vue';
  import { useRouter } from 'vue-router';
  import { useClipboard } from '@vueuse/core';

  const confirmDeleteModal = ref<InstanceType<typeof ConfirmModal>>(),
    fullscreenLoadingMessage =
      ref<InstanceType<typeof FullscreenLoadingMessage>>(),
    manageSessionModal = ref<InstanceType<typeof ConfirmModal>>(),
    renameSessionModal = ref<InstanceType<typeof FormModal>>(),
    registerSessionModal = ref<InstanceType<typeof FormModal>>(),
    scopedSessionTokenModal = ref<InstanceType<typeof Modal>>(),
    page = ref(0),
    selected = ref<string[]>([]),
    selectedSession = ref<Cumulonimbus.Data.Session | null>(null),
    selectedSessionFuzzyUsedAt = computed(() =>
      selectedSession.value?.usedAt
        ? useFuzzyTimeString(ref(new Date(selectedSession.value.usedAt))).value
        : 'Not yet...',
    ),
    selectedSessionPermissions = computed(() => {
      if (
        !selectedSession.value ||
        selectedSession.value.permissionFlags === null
      )
        return null;
      // Convert the permissions bitmask to an array of strings
      return Object.keys(Cumulonimbus.PermissionFlags)
        .filter((key) => isNaN(Number(key)))
        .filter(
          (key) =>
            selectedSession.value!.permissionFlags! &
            Cumulonimbus.PermissionFlags[
              key as keyof typeof Cumulonimbus.PermissionFlags
            ],
        );
    }),
    createdScopedSessionToken = ref<string | null>(null),
    { copied, copy } = useClipboard(),
    router = useRouter(),
    sessions = sessionsStore(),
    toast = toastStore(),
    user = userStore();

  // Switch refs
  const allPermissionsSwitch = ref<InstanceType<typeof Switch>>(),
    accountSwitch = ref<InstanceType<typeof Switch>>(),
    sessionsSwitch = ref<InstanceType<typeof Switch>>(),
    filesSwitch = ref<InstanceType<typeof Switch>>(),
    staffSwitch = ref<InstanceType<typeof Switch>>(),
    staffAccountSwitch = ref<InstanceType<typeof Switch>>(),
    staffSessionsSwitch = ref<InstanceType<typeof Switch>>(),
    staffFilesSwitch = ref<InstanceType<typeof Switch>>(),
    staffSecondFactorsSwitch = ref<InstanceType<typeof Switch>>();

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

  function selectAndAskDelete(sessionId: string) {
    selected.value = [sessionId];
    confirmDeleteModal.value!.show();
  }

  async function onSessionClick(
    session: Pick<Cumulonimbus.Data.Session, 'id' | 'name'>,
  ) {
    manageSessionModal.value!.show();
    try {
      selectedSession.value = (
        await user.client!.getSelfSession(session.id + '')
      ).result;
    } catch (e) {
      console.error(e);
      toast.clientError();
      await fetchSessions();
      manageSessionModal.value!.hide();
    }
  }

  onMounted(fetchSessions);

  async function onManageSessionChoice(choice: boolean) {
    if (choice) {
      fullscreenLoadingMessage.value!.show();
      const status = await sessions.deleteSession(
        selectedSession.value!.id + '',
      );
      if (status) {
        if (selectedSession.value?.id === user.account?.session.id) {
          fullscreenLoadingMessage.value!.hide();
          await manageSessionModal.value!.hide();
          toLogin(router);
        } else {
          selectedSession.value = null;
          toast.show('Session deleted.');
          await fetchSessions();
          fullscreenLoadingMessage.value!.hide();
          await manageSessionModal.value!.hide();
        }
      } else fullscreenLoadingMessage.value!.hide();
    } else {
      await manageSessionModal.value!.hide();
    }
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
          fullscreenLoadingMessage.value!.hide();
          await confirmDeleteModal.value!.hide();
          await user.logout();
        } else {
          selected.value = [];
          toast.show(`Deleted ${status} sessions.`);
          await fetchSessions();
          fullscreenLoadingMessage.value!.hide();
          await confirmDeleteModal.value!.hide();
        }
      } else fullscreenLoadingMessage.value!.hide();
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  async function startRenameSession() {
    await manageSessionModal.value!.hide();
    await renameSessionModal.value!.show();
  }

  async function onRenameSession(newName: { name: string }) {
    if (!selectedSession.value) {
      toast.show('No session selected.');
      return;
    }

    try {
      const status = await sessions.renameSession(
        selectedSession.value.id + '',
        newName.name,
      );
      if (status) {
        selectedSession.value = null;
        toast.show('Session renamed.');
        await fetchSessions();
        await renameSessionModal.value!.hide();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  async function registerSession(fart: any) {
    // Iterate over the switches and build the permissions bitmask
    let permissions = 0;
    theLoop: for (const sw of Object.entries(fart)) {
      if (sw[0] === 'password' || sw[0] === 'short-lived' || sw[0] === '')
        continue;
      switch (sw[0]) {
        case 'ALL':
          if (sw[1]) {
            permissions = Cumulonimbus.PermissionFlags.ALL;
            // Break from the switch statement and the loop
            break theLoop;
          }
          break;
        case 'account':
          if (sw[1]) permissions |= Cumulonimbus.PermissionGroups.ACCOUNT;
          break;
        case 'session':
          if (sw[1]) permissions |= Cumulonimbus.PermissionGroups.SESSION;
          break;
        case 'file':
          if (sw[1]) permissions |= Cumulonimbus.PermissionGroups.FILE;
          break;
        case 'staff':
          if (sw[1]) permissions |= Cumulonimbus.PermissionGroups.STAFF;
          break;
        case 'staff-accounts':
          if (sw[1])
            permissions |= Cumulonimbus.PermissionGroups.STAFF_ACCOUNTS;
          break;
        case 'staff-sessions':
          if (sw[1])
            permissions |= Cumulonimbus.PermissionGroups.STAFF_SESSIONS;
          break;
        case 'staff-files':
          if (sw[1]) permissions |= Cumulonimbus.PermissionGroups.STAFF_FILES;
          break;
        case 'staff-second-factors':
          if (sw[1])
            permissions |= Cumulonimbus.PermissionGroups.STAFF_SECOND_FACTORS;
          break;
        default:
          if (sw[1]) {
            permissions |=
              Cumulonimbus.PermissionFlags[
                sw[0] as keyof typeof Cumulonimbus.PermissionFlags
              ];
          }
          break;
      }
    }

    if (permissions === 0) {
      toast.show('You must select at least one permission.');
      return;
    }

    try {
      const status = await sessions.createScopedSession(
        fart.name,
        permissions,
        fart.password,
        !fart['short-lived'],
      );
      if (status !== null) {
        createdScopedSessionToken.value = status;
        toast.show('Session created.');
        await fetchSessions();
        await registerSessionModal.value!.hide();
        await scopedSessionTokenModal.value!.show();
        copyScopedSessionToken();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  function copyScopedSessionToken() {
    copy(createdScopedSessionToken.value!);
  }
</script>

<style scoped>
  .modal-content .switch-container {
    text-align: left;
  }

  .switch-container.indent-0 {
    margin-left: 0;
  }

  .switch-container.indent-1 {
    margin-left: 2rem;
  }

  .switch-container.indent-2 {
    margin-left: 4rem;
  }

  .switch-container.indent-3 {
    margin-left: 6rem;
  }

  .side-drawer-container {
    display: flex;
    min-height: 60vh;
  }

  .side-drawer-companion-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    flex: 1;
    min-height: 0;
    padding: 1rem 4rem;
    text-align: center;
  }

  @media (max-width: 768px) {
    .side-drawer-companion-content {
      padding: 1rem 1rem;
    }
  }

  .side-button-container {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    padding: 1rem;
    gap: 1rem;
    width: stretch;
  }

  .side-button-container > a,
  .side-button-container > button,
  .side-button-container > a :deep(button) {
    width: stretch;
  }

  :deep(.list-view) {
    width: stretch;
  }

  :deep(.list-item) {
    cursor: pointer;
    overflow: hidden;
    transition: background var(--theme-switch-time) ease;
  }

  :deep(.list-item:hover),
  :deep(.list-item:focus-visible) {
    background: var(--look-page-card);
  }

  :deep(.session-name) {
    min-width: 0;
  }

  :deep(.session-name.current-session) {
    font-weight: bold;
  }

  span.list-button {
    display: inline-block;
    width: 24px;
    height: 24px;
    background-color: var(--look-page-text);
    transition: background-color var(--theme-switch-time) ease;
    cursor: pointer;
  }

  span.list-button.delete {
    background-color: var(--look-dangerous-text);
    mask: url('!/images/close.svg') center / contain no-repeat;
  }

  @media (max-width: 32rem) {
    :deep(.session-id) {
      display: none;
    }
  }
</style>
