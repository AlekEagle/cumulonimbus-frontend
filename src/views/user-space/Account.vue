<template>
  <div class="side-drawer-container">
    <SideDrawer>
      <div class="side-button-container">
        <button
          title="Change how some things are displayed on Cumulonimbus!"
          @click="displayPrefsModal!.show()"
        >
          Display Preferences
        </button>
        <button
          title="Choose which emails Cumulonimbus sends you."
          @click="emailPrefsModal!.show()"
        >
          Email Preferences
        </button>

        <RouterButton
          to="/dashboard/account/sessions"
          title="Look at what devices you have signed in."
          text="Manage Signed-in Devices"
        />
        <RouterButton
          to="/dashboard/account/second-factors"
          title="Manage your second factors."
          text="Manage Second Factors"
        />
        <button
          class="dangerous"
          title="Clean up all sessions you might not recognize,"
          @click="deleteSessionsModal!.show()"
        >
          Sign Out Everywhere
        </button>
        <button
          class="dangerous"
          title="Delete all files that belong to you."
          @click="deleteFilesModal!.show()"
        >
          Delete All Files
        </button>
        <button
          class="dangerous"
          title="Delete your account."
          @click="deleteAccountModal!.show()"
        >
          Delete Account
        </button>
      </div>
    </SideDrawer>
    <div class="side-drawer-companion-content">
      <InfoBoxView>
        <InfoBoxLine label="User ID:">
          <template #default>
            <Code inline :raw-text="user.account!.user.id" />
          </template>
        </InfoBoxLine>
        <InfoBoxLine label="Username:">
          <template #buttons>
            <button
              aria-label="Edit Username"
              @click="usernameFormModal!.show()"
            >
              edit
            </button>
          </template>
          <template #default>
            <Code inline :raw-text="user.account!.user.username" />
          </template>
        </InfoBoxLine>
        <InfoBoxLine label="Email:">
          <template #buttons>
            <button
              aria-label="Edit Email Address"
              @click="emailFormModal!.show()"
            >
              edit
            </button>
          </template>
          <template #default>
            <Code inline :raw-text="user.account!.user.email" />
          </template>
        </InfoBoxLine>
        <InfoBoxLine label="Email Verified:">
          <template v-if="!user.account!.user.verifiedAt" #buttons>
            <button
              aria-label="Resend Verification Email"
              @click="resendVerificationEmailModal!.show()"
            >
              resend
            </button>
          </template>
          <template #default>
            <Code
              inline
              :raw-text="
                user.account!.user.verifiedAt
                  ? toDateString(new Date(user.account!.user.verifiedAt))
                  : 'Not yet...'
              "
            />
          </template>
        </InfoBoxLine>
        <InfoBoxLine label="Domain:">
          <template #buttons>
            <button
              aria-label="Edit Domain Selection"
              @click="domainModal!.show()"
            >
              edit
            </button>
          </template>
          <template #default>
            <Code inline :raw-text="user.domain!" />
          </template>
        </InfoBoxLine>
        <InfoBoxLine label="Last Used Backup Code:">
          <template #default>
            <Code
              inline
              :raw-text="
                user.account!.user.twoFactorBackupCodeUsedAt
                  ? toDateString(
                      new Date(user.account!.user.twoFactorBackupCodeUsedAt),
                    )
                  : 'Never used'
              "
            />
          </template>
        </InfoBoxLine>
      </InfoBoxView>
    </div>
  </div>
  <Modal dismissible title="Display Preferences" ref="displayPrefsModal">
    <p>Change the look and feel of Cumulonimbus to your liking.</p>
    <br />
    <Switch v-model:checked="displayPref.hour12">
      Use 12 hour time format?
    </Switch>
    <Switch v-model:checked="displayPref.prefersListViews">
      Display flies in a list?
    </Switch>
    <br />
    <p>Number of items per page:</p>
    <input
      type="number"
      inputmode="numeric"
      :value="displayPref.itemsPerPage"
      min="1"
      max="50"
      @change="onItemsPerPageChange"
      @input="validateItemsPerPage"
    />
  </Modal>
  <FormModal
    ref="usernameFormModal"
    title="Update Username"
    :disabled="user.loading"
    @submit="updateUsername"
  >
    <input
      type="text"
      placeholder="New Username"
      autocomplete="username"
      name="username"
      :disabled="user.loading"
      required
      autofocus
    />
    <br />
    <input
      type="password"
      placeholder="Current Password"
      autocomplete="current-password"
      name="password"
      :disabled="user.loading"
      required
    />
  </FormModal>
  <FormModal
    ref="emailFormModal"
    title="Update Email"
    :disabled="user.loading"
    @submit="updateEmail"
  >
    <p>
      Changing your email will require you to verify your new email address.
    </p>
    <input
      hidden
      type="text"
      autocomplete="username"
      disabled
      :value="user.account!.user.username"
    />
    <input
      type="email"
      placeholder="New Email"
      autocomplete="email"
      name="email"
      :disabled="user.loading"
      required
      autofocus
    />
    <br />
    <input
      type="password"
      placeholder="Current Password"
      autocomplete="current-password"
      name="password"
      :disabled="user.loading"
      required
    />
  </FormModal>
  <ConfirmModal
    ref="resendVerificationEmailModal"
    title="Resend Verification Email"
    @submit="resendVerificationEmail"
    :disabled="user.loading"
  >
    <p>
      Are you sure you want to resend your verification email? This will send
      another verification email to your email address and the previous one will
      no longer be valid.
    </p>
  </ConfirmModal>
  <FormModal
    ref="passwordFormModal"
    title="Update Password"
    :disabled="user.loading"
    @submit="updatePassword"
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
      placeholder="Current Password"
      autocomplete="current-password"
      name="password"
      :disabled="user.loading"
      required
    />
    <br />
    <input
      type="password"
      placeholder="New Password"
      autocomplete="new-password"
      name="newPassword"
      :disabled="user.loading"
      required
      autofocus
    />
    <br />
    <input
      type="password"
      placeholder="Confirm Password"
      autocomplete="new-password"
      name="confirmNewPassword"
      :disabled="user.loading"
      required
    />
  </FormModal>
  <DomainModal
    ref="domainModal"
    :domain="user.account?.user.domain"
    :subdomain="user.account?.user.subdomain"
    :disabled="user.loading"
    @submit="updateDomain"
    @no-session="toLogin(router)"
  />
  <FormModal
    ref="deleteSessionsModal"
    title="Sign out Everywhere"
    @submit="deleteSessions"
    :disabled="user.loading"
  >
    <p>This is going to sign you out of:</p>
    <p><strong>Browsers</strong></p>
    <p><strong>3rd Party Services</strong></p>
    <p><strong>Uploaders</strong></p>
    <p> Or anything else using your account </p>
    <Switch name="includeSelf">Sign this device out as well</Switch>
  </FormModal>
  <FormModal
    ref="deleteFilesModal"
    title="Delete all Files"
    @submit="deleteFiles"
    :disabled="user.loading"
  >
    <p>This is going to initiate the deletion of all files in your account.</p>
    <p>Once initiated, the deletion process cannot be undone.</p>
    <p>
      You will receive an email when the deletion process has been completed.
    </p>
    <p>Please enter your password to confirm.</p>
    <input
      hidden
      type="text"
      autocomplete="username"
      disabled
      :value="user.account!.user.username"
    />
    <input
      type="password"
      placeholder="Password"
      autocomplete="current-password"
      name="password"
      required
      :disabled="user.loading"
      autofocus
    />
  </FormModal>
  <FormModal
    title="Delete Account"
    ref="deleteAccountModal"
    @submit="deleteAccount"
    :disabled="user.loading"
  >
    <p>This is going to initiate the deletion of your account.</p>
    <p>Once initiated, the deletion process cannot be undone.</p>
    <p>
      You will receive an email when the deletion process has been completed.
    </p>
    <p>Are you sure?</p>
    <input
      type="text"
      placeholder="Username"
      autocomplete="username"
      name="username"
      required
      :disabled="user.loading"
    />
    <br />
    <input
      type="password"
      placeholder="Password"
      autocomplete="current-password"
      name="password"
      required
      :disabled="user.loading"
    />
  </FormModal>
  <Modal dismissible title="Email Preferences" ref="emailPrefsModal">
    <p>Choose which emails Cumulonimbus sends you.</p>
    <br />
    <Switch
      v-for="pref in emailPreferences"
      :key="pref.flag"
      :title="pref.description"
      :checked="isEmailPreferenceEnabled(pref.flag)"
      :disabled="updatingEmailPreference"
      @defer="(_, cancelDefer) => toggleEmailPreference(pref.flag, cancelDefer)"
    >
      {{ pref.label }}
    </Switch>
  </Modal>
</template>

<script lang="ts" setup>
  // Vue Components
  import Code from '&/Code.vue';
  import ConfirmModal from '&/ConfirmModal.vue';
  import DomainModal from '&/DomainModal.vue';
  import FormModal from '&/FormModal.vue';
  import InfoBoxLine from '&/InfoBoxLine.vue';
  import InfoBoxView from '&/InfoBoxView.vue';
  import RouterButton from '&/RouterButton.vue';
  import Modal from '&/Modal.vue';
  import SideDrawer from '&/SideDrawer.vue';
  import Switch from '&/Switch.vue';

  // In-House Modules
  import toDateString from '#/toDateString.js';
  import toLogin from '#/toLogin.js';
  import Cumulonimbus from 'cumulonimbus-wrapper';

  // Store Modules
  import { displayPrefStore } from '$/displayPref.js';
  import { toastStore } from '$/toast.js';
  import { userStore } from '$/user.js';

  // External Modules
  import { ref } from 'vue';
  import { useRouter } from 'vue-router';

  const deleteAccountModal = ref<InstanceType<typeof FormModal>>(),
    deleteFilesModal = ref<InstanceType<typeof ConfirmModal>>(),
    deleteSessionsModal = ref<InstanceType<typeof FormModal>>(),
    displayPref = displayPrefStore(),
    displayPrefsModal = ref<InstanceType<typeof Modal>>(),
    domainModal = ref<InstanceType<typeof DomainModal>>(),
    emailPrefsModal = ref<InstanceType<typeof Modal>>(),
    emailFormModal = ref<InstanceType<typeof FormModal>>(),
    passwordFormModal = ref<InstanceType<typeof FormModal>>(),
    resendVerificationEmailModal = ref<InstanceType<typeof ConfirmModal>>(),
    router = useRouter(),
    toast = toastStore(),
    user = userStore(),
    usernameFormModal = ref<InstanceType<typeof FormModal>>();

  const emailPreferences = [
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.NEW_LOGIN,
        label: 'New Login',
        description:
          'Receive an email when a new login to your account is detected.',
      },
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.NEW_SCOPED_SESSION,
        label: 'New Scoped Session',
        description:
          'Receive an email when a new scoped session is created for your account.',
      },
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.NEW_SECOND_FACTOR,
        label: 'New Second Factor',
        description:
          'Receive an email when a new second factor is added to your account.',
      },
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.DELETED_SECOND_FACTOR,
        label: 'Deleted Second Factor',
        description:
          'Receive an email when a second factor is deleted from your account.',
      },
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.NEW_BACKUP_CODES,
        label: 'New Backup Codes',
        description:
          'Receive an email when new backup codes are generated for your account.',
      },
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.PASSWORD_RESET_REQUEST,
        label: 'Password Reset Request',
        description:
          'Receive an email when a password reset is requested for your account. Disabling this will disable password reset requests unless your account is in lockdown.',
      },
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.USERNAME_CHANGED,
        label: 'Username Changed',
        description: 'Receive an email when your username is changed.',
      },
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.EMAIL_CHANGED,
        label: 'Email Changed',
        description:
          'Receive an email at your old email address when your email address is changed.',
      },
      {
        flag: Cumulonimbus.NotificationPreferenceFlags.PASSWORD_CHANGED,
        label: 'Password Changed',
        description: 'Receive an email when your password is changed.',
      },
    ],
    // Prevents rapid toggles from racing each other.
    updatingEmailPreference = ref(false);

  function isEmailPreferenceEnabled(
    flag: Cumulonimbus.NotificationPreferenceFlags,
  ): boolean {
    // Accounts cached before notification preferences existed default to all enabled.
    return (
      ((user.account?.user.notificationPreferences ?? 511) & flag) === flag
    );
  }

  async function toggleEmailPreference(
    flag: Cumulonimbus.NotificationPreferenceFlags,
    cancelDefer: () => void,
  ) {
    if (updatingEmailPreference.value) {
      cancelDefer();
      return;
    }
    updatingEmailPreference.value = true;
    try {
      const res = await user.setNotificationPreference(
        flag,
        !isEmailPreferenceEnabled(flag),
      );
      // On failure the stored preference is unchanged, so revert the switch.
      if (!res) cancelDefer();
    } catch (error) {
      console.error(error);
      toast.clientError();
      cancelDefer();
    } finally {
      updatingEmailPreference.value = false;
    }
  }

  async function updateUsername(data: { username: string; password: string }) {
    try {
      const res = await user.changeUsername(data.username, data.password);
      if (res) {
        usernameFormModal.value!.hide();
      }
    } catch (error) {
      console.error(error);
      toast.clientError();
    }
  }

  async function updateEmail(data: { email: string; password: string }) {
    try {
      const res = await user.changeEmail(data.email, data.password);
      if (res) {
        emailFormModal.value!.hide();
      }
    } catch (error) {
      console.error(error);
      toast.clientError();
    }
  }

  async function resendVerificationEmail(choice: boolean) {
    if (!choice) return;

    try {
      const res = await user.resendVerificationEmail();
      if (res) {
        toast.show('Sent! Check your email.');
        resendVerificationEmailModal.value!.hide();
      }
    } catch (error) {
      console.error(error);
      toast.clientError();
    }
  }

  async function updatePassword(data: {
    newPassword: string;
    confirmNewPassword: string;
    password: string;
  }) {
    if (data.newPassword !== data.confirmNewPassword) {
      toast.show('New passwords do not match.');
      return;
    }

    try {
      const res = await user.changePassword(data.newPassword, data.password);
      if (res) {
        passwordFormModal.value!.hide();
      }
    } catch (error) {
      console.error(error);
      toast.clientError();
    }
  }

  async function updateDomain(data: { domain: string; subdomain?: string }) {
    try {
      const res = await user.changeDomain(data.domain, data.subdomain);
      if (res) {
        domainModal.value!.hide();
        toast.show(
          `Domain updated to ${data.subdomain ? data.subdomain + '.' : ''}${data.domain}`,
        );
      }
    } catch (error) {
      console.error(error);
      toast.clientError();
    }
  }

  async function deleteSessions(data: { includeSelf: boolean }) {
    try {
      const res = await user.revokeSessions(data.includeSelf);
      if (res > -1) {
        deleteSessionsModal.value!.hide();
        toast.show(`Deleted ${res} sessions.`);
        if (data.includeSelf) {
          toLogin(router, true);
        }
      }
    } catch (error) {
      console.error(error);
      toast.clientError();
    }
  }

  async function deleteFiles(data: { password: string }) {
    try {
      const res = await user.deleteFiles(data.password);
      if (res > -1) {
        toast.show(`Deleted ${res} files.`);
        deleteFilesModal.value!.hide();
      }
    } catch (error) {
      console.error(error);
      toast.clientError();
    }
  }

  async function deleteAccount(data: { username: string; password: string }) {
    try {
      const res = await user.deleteAccount(data.username, data.password);
      if (res) {
        await deleteAccountModal.value!.hide();
        router.replace('/');
        toast.show("We're sad to see you go, but we understand.");
      }
    } catch (error) {
      console.error(error);
      toast.clientError();
    }
  }

  function onItemsPerPageChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.value === '') {
      input.value = displayPref.itemsPerPage + '';
      return;
    }
    if (Number(input.value) < 1) {
      displayPref.itemsPerPage = 1;
    } else if (Number(input.value) > 50) {
      displayPref.itemsPerPage = 50;
    } else {
      displayPref.itemsPerPage = Number(input.value);
    }
  }

  function validateItemsPerPage(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.value === '') return;
    if (Number(input.value) < 1) {
      input.value = '1';
    } else if (Number(input.value) > 50) {
      input.value = '50';
    }
  }
</script>
