<template>
  <div class="side-drawer-container">
    <SideDrawer>
      <div class="side-button-container">
        <BackButton fallback="/dashboard" />
        <button
          title="Change how some things are displayed on Cumulonimbus!"
          @click="displayPrefsModal!.show()"
        >
          Display Preferences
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
          title="Clean up all sessions you might not recognize,"
          @click="deleteSessionsModal!.show()"
        >
          Sign Out Everywhere
        </button>
        <button
          title="Delete's all files that belong to you."
          @click="deleteFilesModal!.show()"
        >
          Delete All Files
        </button>
        <button
          title="Delete's your account."
          @click="deleteAccountModal!.show()"
        >
          Delete Account
        </button>
      </div>
    </SideDrawer>
    <div class="side-drawer-companion-content">
      <h2>Account Overview</h2>
      <div class="account-info-container">
        <div class="account-info-line">
          <span>User ID:</span>
          <div class="account-info-line-inner">
            <Code inline :raw-text="user.account!.user.id" />
          </div>
        </div>
        <div class="account-info-line">
          <span>Username:</span>
          <div class="account-info-line-inner">
            <button
              aria-label="Edit Username"
              @click="usernameFormModal!.show()"
            >
              edit
            </button>
            <Code inline :raw-text="user.account!.user.username" />
          </div>
        </div>
        <div class="account-info-line">
          <span>Email:</span>
          <div class="account-info-line-inner">
            <button
              aria-label="Edit Email Address"
              @click="emailFormModal!.show()"
            >
              edit
            </button>
            <Code inline :raw-text="user.account!.user.email" />
          </div>
        </div>
        <div class="account-info-line">
          <span>Email Verified:</span>
          <div class="account-info-line-inner">
            <Code
              v-if="user.account!.user.verifiedAt"
              inline
              :raw-text="toDateString(new Date(user.account!.user.verifiedAt))"
            />
            <template v-else>
              <span>Not yet...</span>
              <button
                aria-label="Resend Verification Email"
                @click="resendVerificationEmailModal!.show()"
              >
                resend
              </button>
            </template>
          </div>
        </div>
        <div class="account-info-line">
          <span>Domain:</span>
          <div class="account-info-line-inner">
            <button
              aria-label="Edit Domain Selection"
              @click="domainModal!.show()"
            >
              edit
            </button>
            <Code inline :raw-text="user.domain!" />
          </div>
        </div>
        <div class="account-info-line">
          <span>Last Used Backup Code:</span>
          <div class="account-info-line-inner">
            <Code
              v-if="user.account!.user.twoFactorBackupCodeUsedAt"
              inline
              :raw-text="
                toDateString(
                  new Date(user.account!.user.twoFactorBackupCodeUsedAt),
                )
              "
            />
            <template v-else>
              <span>Not yet...</span>
            </template>
          </div>
        </div>
      </div>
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
</template>

<script lang="ts" setup>
  // Vue Components
  import BackButton from '&/BackButton.vue';
  import Code from '&/Code.vue';
  import ConfirmModal from '&/ConfirmModal.vue';
  import DomainModal from '&/DomainModal.vue';
  import FormModal from '&/FormModal.vue';
  import RouterButton from '&/RouterButton.vue';
  import Modal from '&/Modal.vue';
  import SideDrawer from '&/SideDrawer.vue';
  import Switch from '&/Switch.vue';

  // In-House Modules
  import toDateString from '#/toDateString.js';
  import toLogin from '#/toLogin.js';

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
    emailFormModal = ref<InstanceType<typeof FormModal>>(),
    passwordFormModal = ref<InstanceType<typeof FormModal>>(),
    resendVerificationEmailModal = ref<InstanceType<typeof ConfirmModal>>(),
    router = useRouter(),
    toast = toastStore(),
    user = userStore(),
    usernameFormModal = ref<InstanceType<typeof FormModal>>();

  async function updateUsername(data: { username: string; password: string }) {
    const oldUsername = user.account!.user.username;
    try {
      const res = await user.changeUsername(data.username, data.password);
      if (res) {
        const token = user.accounts[oldUsername]!;
        delete user.accounts[oldUsername];
        user.accounts[data.username] = token;
        usernameFormModal.value!.hide();
      } else toast.genericError();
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

<style scoped>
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

  .account-info-container {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
    margin-bottom: 2rem;
    border: 1px solid var(--look-page-text);
    padding: 1rem;
    border-radius: 0.5rem;
    min-width: 60vw;
    max-width: 80vw;
    overflow: auto;
  }

  @media (max-width: 768px) {
    .side-drawer-companion-content {
      padding: 1rem 0;
    }
  }

  .account-info-line {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
    width: stretch;
  }

  .account-info-line span {
    font-weight: bold;
    font-size: 1.25rem;
    color: var(--look-page-text);
    margin-right: 0.5rem;
  }

  .account-info-line button {
    color: var(--look-page-text);
    text-decoration: underline;
    margin-left: 0.5rem;
    padding: 0;
    margin: 0 0.5rem 0 0;
    background: none;
    border: none;
  }
</style>
