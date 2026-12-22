<template>
  <div class="side-drawer-container">
    <SideDrawer>
      <div class="side-button-container">
        <RouterButton
          :to="`/staff/files?user=${otherUser.data?.id}`"
          title="View this user's files"
          text="View Files"
          :disabled="!otherUser.data"
        />
        <RouterButton
          :to="`/staff/user/sessions?id=${otherUser.data?.id}`"
          title="View this user's sessions"
          text="View Sessions"
          :disabled="!otherUser.data"
        />
        <RouterButton
          :to="`/staff/user/second-factors?id=${otherUser.data?.id}`"
          title="View this user's second factors"
          text="View Second Factors"
          :disabled="!otherUser.data"
        />
        <button
          title="Choose which emails Cumulonimbus sends this user."
          :disabled="!otherUser.data"
          @click="emailPrefsModal!.show()"
        >
          Email Preferences
        </button>
        <button
          class="dangerous"
          title="Sign this user out everywhere"
          :disabled="!otherUser.data"
          @click="signOutModal!.show()"
        >
          Sign Out Everywhere
        </button>
        <button
          class="dangerous"
          title="Delete this user's files"
          :disabled="!otherUser.data"
          @click="deleteUserFilesModal!.show()"
        >
          Delete User's Files
        </button>
        <button
          class="dangerous"
          title="Delete this user"
          :disabled="!otherUser.data"
          @click="deleteUserModal!.show()"
        >
          Delete User
        </button>
      </div>
    </SideDrawer>
    <div class="side-drawer-companion-content">
      <InfoBoxView v-if="otherUser.data && !otherUser.loading">
        <InfoBoxLine label="User ID:">
          <template #default>
            <Code inline :raw-text="otherUser.data.id" />
          </template>
        </InfoBoxLine>
        <InfoBoxLine label="Username:">
          <template #buttons>
            <button
              aria-label="Edit Username"
              @click="changeUsernameModal!.show()"
            >
              edit
            </button>
          </template>
          <template #default>
            <Code inline :raw-text="otherUser.data.username" />
          </template>
        </InfoBoxLine>
        <InfoBoxLine label="Email:">
          <template #buttons>
            <button aria-label="Edit Email" @click="changeEmailModal!.show()">
              edit
            </button>
          </template>
          <template #default>
            <Code inline :raw-text="otherUser.data.email" />
          </template>
        </InfoBoxLine>
        <InfoBoxLine label="Verified:">
          <template #buttons>
            <button
              v-if="!otherUser.data.verifiedAt"
              aria-label="Resend Verification Email"
              @click="resendVerificationEmailModal!.show()"
            >
              resend
            </button>
            <button
              :aria-label="
                otherUser.data.verifiedAt
                  ? 'Unverify User\'s Email'
                  : 'Verify User\'s Email'
              "
              @click="changeVerifiedModal!.show()"
              v-text="otherUser.data.verifiedAt ? 'unverify' : 'verify'"
            />
          </template>
          <template #default>
            <Code
              inline
              :raw-text="
                otherUser.data.verifiedAt
                  ? toDateString(new Date(otherUser.data.verifiedAt))
                  : 'Not yet...'
              "
            />
          </template>
        </InfoBoxLine>
        <InfoBoxLine label="Domain:">
          <template #buttons>
            <button aria-label="Edit Domain" @click="changeDomainModal!.show()">
              edit
            </button>
          </template>
          <template #default>
            <Code inline :raw-text="domain" />
          </template>
        </InfoBoxLine>
        <InfoBoxLine label="Staff:">
          <template #buttons>
            <button
              :aria-label="
                otherUser.data.staff ? 'Revoke Staff' : 'Grant Staff'
              "
              @click="changeStaffModal!.show()"
              v-text="otherUser.data.staff ? 'revoke' : 'grant'"
            />
          </template>
          <template #default>
            <Code inline :raw-text="otherUser.data.staff ? 'Yes' : 'No'" />
          </template>
        </InfoBoxLine>
        <InfoBoxLine label="Banned:">
          <template #buttons>
            <button
              :aria-label="otherUser.data.bannedAt ? 'Unban User' : 'Ban User'"
              @click="changeBanModal!.show()"
              v-text="otherUser.data.bannedAt ? 'unban' : 'ban'"
            />
          </template>
          <template #default>
            <Code
              inline
              :raw-text="
                otherUser.data.bannedAt
                  ? toDateString(new Date(otherUser.data.bannedAt))
                  : 'Not banned'
              "
            />
          </template>
        </InfoBoxLine>
        <InfoBoxLine label="Created At:">
          <template #default>
            <Code
              inline
              :raw-text="toDateString(new Date(otherUser.data.createdAt))"
            />
          </template>
        </InfoBoxLine>
        <InfoBoxLine label="Updated At:">
          <template #default>
            <Code
              inline
              :raw-text="toDateString(new Date(otherUser.data.updatedAt))"
            />
          </template>
        </InfoBoxLine>
        <InfoBoxLine label="Last Used Backup Code:">
          <template #default>
            <Code
              inline
              :raw-text="
                otherUser.data.twoFactorBackupCodeUsedAt
                  ? toDateString(
                      new Date(otherUser.data.twoFactorBackupCodeUsedAt),
                    )
                  : 'Never used'
              "
            />
          </template>
        </InfoBoxLine>
      </InfoBoxView>
      <LoadingMessage v-else spinner />
    </div>
  </div>
  <FormModal
    ref="changeUsernameModal"
    title="Change Username"
    @submit="updateUsername"
    :disabled="otherUser.loading"
  >
    <input
      type="text"
      placeholder="New Username"
      name="username"
      required
      autocomplete="off"
      :disabled="otherUser.loading"
    />
    <br />
    <input
      hidden
      type="text"
      autocomplete="username"
      disabled
      :value="user.account!.user.username"
    />
    <input
      type="password"
      placeholder="Your Password"
      name="password"
      required
      autocomplete="off"
      :disabled="otherUser.loading"
    />
  </FormModal>
  <FormModal
    ref="changeEmailModal"
    title="Change Email"
    @submit="updateEmail"
    :disabled="otherUser.loading"
  >
    <input
      type="email"
      placeholder="New Email"
      name="email"
      required
      autocomplete="off"
      :disabled="otherUser.loading"
    />
    <br />
    <input
      hidden
      type="text"
      autocomplete="username"
      disabled
      :value="user.account!.user.username"
    />
    <input
      type="password"
      placeholder="Your Password"
      name="password"
      required
      autocomplete="off"
      :disabled="otherUser.loading"
    />
  </FormModal>
  <FormModal
    ref="changeVerifiedModal"
    title="Change Verified Status"
    @submit="updateVerified"
    :disabled="otherUser.loading"
  >
    <p>
      Are you sure you want to
      {{ otherUser.data?.verifiedAt ? 'unverify' : 'verify' }}
      <Code inline :raw-text="otherUser.data?.username" />'s email?
    </p>
    <br />
    <input
      hidden
      type="text"
      autocomplete="username"
      disabled
      :value="user.account!.user.username"
    />
    <input
      type="password"
      placeholder="Your Password"
      name="password"
      required
      autocomplete="off"
      :disabled="otherUser.loading"
    />
  </FormModal>
  <ConfirmModal
    ref="resendVerificationEmailModal"
    title="Resend Verification Email"
    @submit="resendVerificationEmail"
    :disabled="otherUser.loading"
  >
    <p>
      Are you sure you want to send a verification email to
      <Code inline :raw-text="otherUser.data?.username" />?
    </p>
    <p>If they have already requested one, it will be invalidated.</p>
  </ConfirmModal>
  <FormModal
    ref="changePasswordModal"
    title="Change Password"
    @submit="updatePassword"
    :disabled="otherUser.loading"
  >
    <input
      hidden
      type="text"
      autocomplete="username"
      disabled
      :value="user.account!.user.username"
    />
    <input
      type="password"
      placeholder="Your Password"
      name="password"
      required
      autocomplete="off"
      :disabled="otherUser.loading"
    />
    <Separator />
    <input
      type="password"
      placeholder="New Password"
      name="newPassword"
      required
      autocomplete="off"
      :disabled="otherUser.loading"
    />
    <br />
    <input
      type="password"
      placeholder="Confirm Password"
      name="confirmNewPassword"
      required
      autocomplete="off"
      :disabled="otherUser.loading"
    />
  </FormModal>
  <DomainModal
    ref="changeDomainModal"
    @submit="updateDomain"
    :disabled="otherUser.loading"
    :domain="otherUser.data?.domain || ''"
    :subdomain="otherUser.data?.subdomain"
  />
  <FormModal
    ref="changeStaffModal"
    title="Change Staff Status"
    @submit="updateStaff"
    :disabled="otherUser.loading"
  >
    <p>
      Are you sure you want to {{ otherUser.data?.staff ? 'revoke' : 'grant' }}
      <Code inline :raw-text="otherUser.data?.username" /> staff status?
    </p>
    <br />
    <input
      hidden
      type="text"
      autocomplete="username"
      disabled
      :value="user.account!.user.username"
    />
    <input
      type="password"
      placeholder="Your Password"
      name="password"
      required
      autocomplete="off"
      :disabled="otherUser.loading"
    />
  </FormModal>
  <FormModal
    ref="changeBanModal"
    title="Change Ban Status"
    @submit="updateBan"
    :disabled="otherUser.loading"
  >
    <p>
      Are you sure you want to
      {{ otherUser.data?.bannedAt ? 'unban' : 'ban' }}
      <Code inline :raw-text="otherUser.data?.username" />?
    </p>
    <textarea
      v-if="!otherUser.data?.bannedAt"
      name="reason"
      placeholder="Provide your reasoning..."
      required
    />
    <br v-if="!otherUser.data?.bannedAt" />
    <input
      hidden
      type="text"
      autocomplete="username"
      disabled
      :value="user.account!.user.username"
    />
    <input
      type="password"
      placeholder="Your Password"
      name="password"
      required
      autocomplete="off"
      :disabled="otherUser.loading"
    />
  </FormModal>
  <FormModal
    ref="signOutModal"
    title="Sign User Out Everywhere"
    @submit="signOut"
    :disabled="otherUser.loading"
  >
    <p>
      Are you sure you want to sign
      <Code inline :raw-text="otherUser.data?.username" /> out everywhere?
    </p>
    <br />
    <input
      hidden
      type="text"
      autocomplete="username"
      disabled
      :value="user.account!.user.username"
    />
    <input
      type="password"
      placeholder="Your Password"
      name="password"
      required
      autocomplete="off"
      :disabled="otherUser.loading"
    />
  </FormModal>
  <FormModal
    ref="deleteUserFilesModal"
    title="Delete User Files"
    @submit="deleteUserFiles"
    :disabled="otherUser.loading"
  >
    <p>
      Are you sure you want to initiate the deletion of
      <Code inline :raw-text="otherUser.data?.username" />'s files?
    </p>
    <p>Once initiated, the deletion process cannot be undone.</p>
    <p>
      The user will be notified via email once the deletion process is complete.
    </p>
    <br />
    <input
      hidden
      type="text"
      autocomplete="username"
      disabled
      :value="user.account!.user.username"
    />
    <input
      type="password"
      placeholder="Your Password"
      name="password"
      required
      autocomplete="off"
      :disabled="otherUser.loading"
    />
  </FormModal>
  <FormModal
    ref="deleteUserModal"
    title="Delete User"
    @submit="deleteUser"
    :disabled="otherUser.loading"
  >
    <p>
      Are you sure you want to initiate the deletion of
      <Code inline :raw-text="otherUser.data?.username" />'s account?
    </p>
    <p>
      This will delete all of
      <Code inline :raw-text="otherUser.data?.username" />'s files and account.
    </p>
    <p>Once initiated, the deletion process cannot be undone.</p>
    <p>
      The user will be notified via email once the deletion process is complete.
    </p>
    <br />
    <input
      hidden
      type="text"
      autocomplete="username"
      disabled
      :value="user.account!.user.username"
    />
    <input
      type="password"
      placeholder="Your Password"
      name="password"
      required
      autocomplete="off"
      :disabled="otherUser.loading"
    />
  </FormModal>
  <Modal dismissible title="Email Preferences" ref="emailPrefsModal">
    <p>
      Choose which emails Cumulonimbus sends
      <Code inline :raw-text="otherUser.data?.username" />.
    </p>
    <br />
    <Switch
      v-for="pref in emailPreferences"
      :key="pref.flag"
      :title="pref.description"
      :checked="isEmailPreferenceEnabled(pref.flag)"
      :disabled="selectedEmailPreference !== null || otherUser.loading"
      @defer="
        (_, cancelDefer) => handleEmailPreferenceToggle(pref, cancelDefer)
      "
    >
      {{ pref.label }}
    </Switch>
  </Modal>
  <FormModal
    ref="emailPreferencePasswordModal"
    title="Toggle Email Preference?"
    :disabled="otherUser.loading"
    @submit="commitEmailPreferenceToggle"
    @cancel="cancelEmailPreferenceToggle"
  >
    <p>
      {{ selectedEmailPreferenceEnabled ? 'Disabling' : 'Enabling' }}
      <Code :raw-text="selectedEmailPreference?.label ?? ''" inline /> for
      <Code inline :raw-text="otherUser.data?.username" />.
    </p>
    <br />
    <p>Please enter your password to confirm this action.</p>
    <input
      hidden
      type="text"
      autocomplete="username"
      disabled
      :value="user.account?.user.username"
    />
    <input
      type="password"
      placeholder="Your Password"
      name="password"
      required
      autocomplete="off"
      :disabled="otherUser.loading"
    />
  </FormModal>
</template>

<script lang="ts" setup>
  // Vue Components
  import Code from '&/Code.vue';
  import ConfirmModal from '&/ConfirmModal.vue';
  import DomainModal from '&/DomainModal.vue';
  import FormModal from '&/FormModal.vue';
  import InfoBoxLine from '&/InfoBoxLine.vue';
  import InfoBoxView from '&/InfoBoxView.vue';
  import LoadingMessage from '&/LoadingMessage.vue';
  import Modal from '&/Modal.vue';
  import RouterButton from '&/RouterButton.vue';
  import Separator from '&/Separator.vue';
  import SideDrawer from '&/SideDrawer.vue';
  import Switch from '&/Switch.vue';

  // In-House Modules
  import useBackWithFallback from '#/useBackWithFallback.js';
  import toDateString from '#/toDateString.js';
  import Cumulonimbus from 'cumulonimbus-wrapper';

  // Store Modules
  import { userStore } from '$/user.js';
  import { otherUserStore } from '$/staff-space/user.js';
  import { toastStore } from '$/toast.js';
  import { usersStore } from '$/staff-space/users.js';

  // External Modules
  import { ref, computed, onMounted } from 'vue';
  import { useRouter } from 'vue-router';

  const user = userStore(),
    users = usersStore(),
    otherUser = otherUserStore(),
    router = useRouter(),
    toast = toastStore(),
    backWithFallback = useBackWithFallback(),
    changeUsernameModal = ref<InstanceType<typeof FormModal>>(),
    changeEmailModal = ref<InstanceType<typeof FormModal>>(),
    changeVerifiedModal = ref<InstanceType<typeof FormModal>>(),
    resendVerificationEmailModal = ref<InstanceType<typeof ConfirmModal>>(),
    changePasswordModal = ref<InstanceType<typeof FormModal>>(),
    changeDomainModal = ref<InstanceType<typeof DomainModal>>(),
    changeStaffModal = ref<InstanceType<typeof FormModal>>(),
    changeBanModal = ref<InstanceType<typeof FormModal>>(),
    signOutModal = ref<InstanceType<typeof ConfirmModal>>(),
    deleteUserFilesModal = ref<InstanceType<typeof FormModal>>(),
    deleteUserModal = ref<InstanceType<typeof FormModal>>(),
    emailPrefsModal = ref<InstanceType<typeof Modal>>(),
    emailPreferencePasswordModal = ref<InstanceType<typeof FormModal>>();

  interface EmailPreference {
    flag: Cumulonimbus.NotificationPreferenceFlags;
    label: string;
    description: string;
  }

  const emailPreferences: EmailPreference[] = [
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.NEW_LOGIN,
        label: 'New Login',
        description:
          'Receive an email when a new login to their account is detected.',
      },
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.NEW_SCOPED_SESSION,
        label: 'New Scoped Session',
        description:
          'Receive an email when a new scoped session is created for their account.',
      },
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.NEW_SECOND_FACTOR,
        label: 'New Second Factor',
        description:
          'Receive an email when a new second factor is added to their account.',
      },
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.DELETED_SECOND_FACTOR,
        label: 'Deleted Second Factor',
        description:
          'Receive an email when a second factor is deleted from their account.',
      },
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.NEW_BACKUP_CODES,
        label: 'New Backup Codes',
        description:
          'Receive an email when new backup codes are generated for their account.',
      },
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.PASSWORD_RESET_REQUEST,
        label: 'Password Reset Request',
        description:
          'Receive an email when a password reset is requested for their account. Disabling this will disable password reset requests unless their account is in lockdown.',
      },
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.USERNAME_CHANGED,
        label: 'Username Changed',
        description: 'Receive an email when their username is changed.',
      },
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.EMAIL_CHANGED,
        label: 'Email Changed',
        description:
          'Receive an email at their old email address when their email address is changed.',
      },
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.PASSWORD_CHANGED,
        label: 'Password Changed',
        description: 'Receive an email when their password is changed.',
      },
    ],
    selectedEmailPreference = ref<EmailPreference | null>(null),
    // The state of the selected preference when it was toggled.
    selectedEmailPreferenceEnabled = ref(false),
    cancelDeferFunc = ref<() => void>();

  function isEmailPreferenceEnabled(
    flag: Cumulonimbus.NotificationPreferenceFlags,
  ): boolean {
    return ((otherUser.data?.notificationPreferences ?? 511) & flag) === flag;
  }

  function handleEmailPreferenceToggle(
    pref: EmailPreference,
    cancelDefer: () => void,
  ) {
    selectedEmailPreference.value = pref;
    selectedEmailPreferenceEnabled.value = isEmailPreferenceEnabled(pref.flag);
    cancelDeferFunc.value = cancelDefer;
    emailPreferencePasswordModal.value?.show();
  }

  async function commitEmailPreferenceToggle({
    password,
  }: {
    password: string;
  }) {
    if (!selectedEmailPreference.value) {
      toast.clientError();
      cancelEmailPreferenceToggle();
      return;
    }
    const pref = selectedEmailPreference.value,
      enabled = selectedEmailPreferenceEnabled.value;
    try {
      if (
        await otherUser.setNotificationPreference(pref.flag, !enabled, password)
      ) {
        toast.show(
          (enabled ? 'Disabled ' : 'Enabled ') +
            pref.label +
            ' emails for ' +
            otherUser.data?.username +
            '.',
        );
        emailPreferencePasswordModal.value?.hide();
        cancelDeferFunc.value = undefined;
        selectedEmailPreference.value = null;
      }
    } catch (error) {
      console.error(error);
      toast.clientError();
      cancelEmailPreferenceToggle();
      emailPreferencePasswordModal.value?.hide();
    }
  }

  function cancelEmailPreferenceToggle() {
    if (cancelDeferFunc.value) {
      cancelDeferFunc.value();
      cancelDeferFunc.value = undefined;
    }
    selectedEmailPreference.value = null;
  }

  const domain = computed(() =>
    otherUser.data
      ? otherUser.data.subdomain
        ? `${otherUser.data.subdomain}.${otherUser.data.domain}`
        : otherUser.data.domain
      : '',
  );

  onMounted(() => {
    if (
      !otherUser.data ||
      router.currentRoute.value.query.id !== otherUser.data.id
    )
      fetchUser();
  });

  async function fetchUser() {
    try {
      await otherUser.getUser(router.currentRoute.value.query.id as string);
    } catch (error) {
      toast.clientError();
      console.error(error);
    }
  }

  async function updateUsername({
    username,
    password,
  }: {
    username: string;
    password: string;
  }) {
    try {
      const status = await otherUser.updateUsername(username, password);
      if (status) {
        toast.show('Username updated.');
        changeUsernameModal.value!.hide();
      }
    } catch (error) {
      toast.clientError();
      console.error(error);
    }
  }

  async function updateEmail({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) {
    try {
      const status = await otherUser.updateEmail(email, password);
      if (status) {
        toast.show('Email updated.');
        changeEmailModal.value!.hide();
      }
    } catch (error) {
      toast.clientError();
      console.error(error);
    }
  }

  async function updateVerified({ password }: { password: string }) {
    try {
      const status = otherUser.data?.verifiedAt
        ? await otherUser.unverifyEmail(password)
        : await otherUser.verifyEmail(password);
      if (status) {
        toast.show('Verified status updated.');
        changeVerifiedModal.value!.hide();
      }
    } catch (error) {
      toast.clientError();
      console.error(error);
    }
  }

  async function resendVerificationEmail(choice: boolean) {
    if (!choice) {
      resendVerificationEmailModal.value!.hide();
      return;
    }
    try {
      const status = await otherUser.resendVerificationEmail();
      if (status) {
        toast.show('Verification email sent.');
        resendVerificationEmailModal.value!.hide();
      }
    } catch (error) {
      toast.clientError();
      console.error(error);
    }
  }

  async function updatePassword({
    password,
    newPassword,
    confirmNewPassword,
  }: {
    password: string;
    newPassword: string;
    confirmNewPassword: string;
  }) {
    if (newPassword !== confirmNewPassword) {
      toast.show('New passwords do not match.');
      return;
    }

    try {
      const status = await otherUser.updatePassword(password, newPassword);
      if (status) {
        toast.show('Password updated.');
        changePasswordModal.value!.hide();
      }
    } catch (error) {
      toast.clientError();
      console.error(error);
    }
  }

  async function updateDomain(data: { domain: string; subdomain?: string }) {
    try {
      const status = await otherUser.updateDomain(data.domain, data.subdomain);
      if (status) {
        toast.show('Domain updated.');
        changeDomainModal.value!.hide();
      }
    } catch (error) {
      toast.clientError();
      console.error(error);
    }
  }

  async function updateStaff({ password }: { password: string }) {
    try {
      const status = otherUser.data?.staff
        ? await otherUser.revokeStaff(password)
        : await otherUser.grantStaff(password);
      if (status) {
        toast.show(
          `Staff status ${otherUser.data?.staff ? 'granted' : 'revoked'}.`,
        );
        changeStaffModal.value!.hide();
      }
    } catch (error) {
      toast.clientError();
      console.error(error);
    }
  }

  async function updateBan({
    reason,
    password,
  }: {
    reason: string;
    password: string;
  }) {
    try {
      const status = otherUser.data?.bannedAt
        ? await otherUser.unbanUser(password)
        : await otherUser.banUser(reason, password);
      if (status) {
        toast.show(`${otherUser.data?.bannedAt ? 'Banned' : 'Unbanned'} user.`);
        changeBanModal.value!.hide();
      }
    } catch (error) {
      toast.clientError();
      console.error(error);
    }
  }

  async function signOut({ password }: { password: string }) {
    try {
      const status = await otherUser.deleteAllSessions(password);
      if (status > -1) {
        toast.show(`Signed out ${status} session${status === 1 ? '' : 's'}.`);
        signOutModal.value!.hide();
      }
    } catch (error) {
      toast.clientError();
      console.error(error);
    }
  }

  async function deleteUserFiles({ password }: { password: string }) {
    try {
      const status = await otherUser.deleteAllFiles(password);
      if (status > -1) {
        toast.show(`Deleted ${status} file${status === 1 ? '' : 's'}.`);
        deleteUserFilesModal.value!.hide();
      }
    } catch (error) {
      toast.clientError();
      console.error(error);
    }
  }

  async function deleteUser({ password }: { password: string }) {
    try {
      const status = await otherUser.deleteUser(password);
      if (status) {
        toast.show('User deleted.');
        otherUser.data = null;
        await deleteUserModal.value!.hide();
        await users.getUsers(users.page);
        await backWithFallback('/staff/users', true);
      }
    } catch (error) {
      toast.clientError();
      console.error(error);
    }
  }
</script>
