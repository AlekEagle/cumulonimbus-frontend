<template>
  <div class="side-drawer-container">
    <SideDrawer>
      <div class="side-button-container">
        <BackButton fallback="/dashboard/account" />
        <button
          title="Enroll a new second factor for authentication!"
          @click="registerNewSecondFactorModal?.show()"
        >
          Register New
        </button>
        <button
          @click="beginRegenerateBackupCodes"
          title="Regenerate your backup codes."
          v-if="secondFactors.data ? secondFactors.data.count > 0 : false"
        >
          Regenerate Backup Codes
        </button>
        <button
          @click="confirmDeleteMultipleModal!.show()"
          title="Delete selected second factors."
          v-if="selected.length > 0"
        >
          Delete Selected
        </button>
        <button
          @click="deleteAllSecondFactorsModal?.show()"
          title="Delete all your second factors."
          v-if="secondFactors.data ? secondFactors.data.count > 0 : false"
        >
          Delete All
        </button>
      </div>
    </SideDrawer>
    <div class="side-drawer-companion-content">
      <h2>Your Second Factors</h2>
      <Paginator
        v-model="page"
        @page-change="fetchSecondFactors"
        :item-count="secondFactors.data?.count || 0"
        :disabled="secondFactors.loading"
      >
        <template v-if="!secondFactors.loading">
          <template v-if="!secondFactors.errored">
            <ListView v-if="secondFactors.data && secondFactors.data.count > 0">
              <ListItem
                v-for="factor in secondFactors.data.items"
                :key="factor.id"
                :title="factor.name"
                @click="onSecondFactorClick(factor)"
              >
                <ListColumn fit-content dont-pass-click>
                  <Checkmark
                    :checked="selected.includes(factor.id + '')"
                    @change="toggleSelection(factor.id + '')"
                  />
                </ListColumn>
                <ListColumn class="factor-name">{{ factor.name }}</ListColumn>
                <ListColumn no-wrap class="factor-id">
                  <Code inline :raw-text="factor.id" />
                </ListColumn>
                <ListColumn fit-content dont-pass-click>
                  <span
                    class="list-button delete"
                    @click.stop="selectAndAskDelete(factor.id)"
                  />
                </ListColumn>
              </ListItem>
            </ListView>
            <div v-else class="no-content-container">
              <h1>No second factors found.</h1>
              <button @click="registerNewSecondFactorModal?.show()">
                Register New Second Factor
              </button>
            </div>
          </template>
          <template v-else>
            <h1>Something went wrong.</h1>
            <button @click="fetchSecondFactors">Try again</button>
          </template>
        </template>
        <template v-else>
          <LoadingMessage spinner />
        </template>
      </Paginator>
    </div>
  </div>

  <ConfirmModal
    ref="manageSecondFactorModal"
    :title="selectedFactor?.name"
    @submit="manageSecondFactor"
    deny-button="Close"
    confirm-button="Remove"
  >
    <template v-if="!!selectedFactor">
      <span class="sb-code-label">
        <p>Type:</p>
        <Code inline :raw-text="selectedFactor.type" />
      </span>
      <span class="sb-code-label">
        <p>Registered:</p>
        <Code
          inline
          :raw-text="toDateString(new Date(selectedFactor.createdAt))"
        />
      </span>
      <span class="sb-code-label">
        <p>Last Updated:</p>
        <Code
          inline
          :raw-text="toDateString(new Date(selectedFactor.updatedAt))"
        />
      </span>
      <span class="sb-code-label">
        <p>Last Used:</p>
        <Code inline :raw-text="selectedFactorFuzzyLastUsedAt" />
      </span>
    </template>
    <LoadingMessage spinner v-else />
  </ConfirmModal>

  <FormModal
    ref="confirmDeleteModal"
    title="Are you sure?"
    @submit="deleteSecondFactor"
    :disabled="secondFactors.loading"
  >
    <p>
      Are you sure you want to delete the second factor
      <code v-text="selectedFactor?.name" />? This action cannot be undone.
    </p>

    <input
      hidden
      type="text"
      autocomplete="username"
      :value="user.account?.user.username"
    />
    <input
      type="password"
      placeholder="Your Password"
      name="password"
      required
      autocomplete="current-password"
      :disabled="secondFactors.loading"
    />
  </FormModal>

  <FormModal
    ref="confirmDeleteMultipleModal"
    title="Are you sure?"
    @submit="deleteSecondFactors"
    :disabled="secondFactors.loading"
  >
    <p>
      Are you sure you want to delete these
      <code v-text="selected.length" /> second factors? This action cannot be
      undone.
    </p>

    <input
      hidden
      type="text"
      autocomplete="username"
      :value="user.account?.user.username"
    />
    <input
      type="password"
      placeholder="Your Password"
      name="password"
      required
      autocomplete="current-password"
      :disabled="secondFactors.loading"
    />
  </FormModal>

  <FormModal
    ref="deleteAllSecondFactorsModal"
    title="Are you sure?"
    @submit="deleteAllSecondFactors"
    :disabled="secondFactors.loading"
  >
    <p>
      Are you sure you want to delete all your second factors? This action
      cannot be undone.
    </p>

    <input
      hidden
      type="text"
      autocomplete="username"
      :value="user.account?.user.username"
    />
    <input
      type="password"
      placeholder="Your Password"
      name="password"
      required
      autocomplete="current-password"
      :disabled="secondFactors.loading"
    />
  </FormModal>

  <Modal
    ref="registerNewSecondFactorModal"
    title="New Second Factor"
    close-button="Nevermind"
    dismissible
  >
    <p>What type of second factor would you like to add to your account?</p>
    <br />
    <p>
      <strong>Authenticator App:</strong> An authenticator app is an app that
      will generate a 6 digit code every 30 seconds, all you have to do is enter
      one of those codes when we ask for one.
    </p>
    <br />
    <p>
      <strong>Security Key:</strong> A security key is a physical device that
      you can plug into your computer or tap on your phone to verify your
      identity.
    </p>
    <br />
    <div class="modal-footer">
      <button @click="beginTOTPRegistration">Authenticator App</button>
      <button @click="beginWebAuthnRegistration">Security Key</button>
    </div>
  </Modal>

  <FormModal
    ref="secondFactorPasswordModal"
    title="Enter Your Password"
    @submit="registerNewSecondFactor"
    :disabled="secondFactors.loading"
  >
    <p>
      {{
        factorTypeToRegister !== 'backup'
          ? "Awesome, let's get you set up with a new second factor"
          : "Alright, let's get you some new backup codes"
      }}. Please enter your password to confirm.
    </p>
    <input
      type="password"
      placeholder="Your Password"
      name="password"
      required
      autocomplete="off"
      :disabled="secondFactors.loading"
    />
  </FormModal>
  <FormModal
    ref="secondFactorRegistrationModal"
    title="New Second Factor"
    @submit="completeSecondFactorRegistration"
    :disabled="secondFactors.loading"
    confirm-button="Register"
  >
    <p>Time Remaining: <Code inline :raw-text="registrationTimeout" /></p>
    <template v-if="registrationData!.type === 'totp'">
      <p>
        Please click or scan the QR code below to register your new
        authenticator app.
      </p>
      <a :href="totpRegisterUrl!" target="_blank" rel="noopener noreferrer">
        <img :src="qrCode!" alt="QR Code" />
      </a>
      <p>
        If you are unable to scan the QR code, you can manually enter the
        following code into your authenticator app:
      </p>
      <Code :raw-text="registrationData?.secret" copy />

      <p>
        Once you've completed that, please enter the code generated by your
        authenticator app below.
      </p>
      <input
        type="text"
        placeholder="Your Code"
        name="code"
        required
        autocomplete="off"
        :disabled="secondFactors.loading"
        maxlength="6"
      />
      <p>
        And finally, please give your new second factor a name. This will help
        you identify it in the future.
      </p>
      <input
        type="text"
        placeholder="Name"
        name="name"
        required
        autocomplete="off"
        :disabled="secondFactors.loading"
      />
    </template>
    <template v-else-if="factorTypeToRegister === 'webauthn'">
      <p>
        Give your new security key a name. This will help you identify it in the
        future.
      </p>
      <input
        type="text"
        placeholder="Name"
        name="name"
        required
        autocomplete="off"
        :disabled="secondFactors.loading"
      />
      <p>
        When you're ready, click the register button to register your new
        security key.
      </p>
    </template>
    <template v-else>
      <h1> You shouldn't even be here. </h1>
    </template>
  </FormModal>

  <Modal ref="backupCodesModal" title="Backup Codes">
    <p>
      Below are your new backup codes. Please store these in a safe place. You
      will not be able to view these codes again.
    </p>

    <pre><code v-text="registrationCompleteData!.codes!.join('\n')" /></pre>
    <template #footer>
      <button @click="closeBackupCodesModal">Close</button>
      <button @click="saveBackupCodes">Save</button>
      <button @click="printBackupCodes">Print</button>
    </template>
  </Modal>
</template>

<script lang="ts" setup>
  // Vue Components
  import BackButton from '&/BackButton.vue';
  import Checkmark from '&/Checkmark.vue';
  import Code from '&/Code.vue';
  import ContentBox from '&/ContentBox.vue';
  import ListColumn from '&/ListColumn.vue';
  import ListItem from '&/ListItem.vue';
  import ListView from '&/ListView.vue';
  import Paginator from '&/Paginator.vue';
  import SelectableContentBox from '&/SelectableContentBox.vue';
  import SideDrawer from '&/SideDrawer.vue';
  import SkeletonContentBoxes from '&/SkeletonContentBoxes.vue';
  import ConfirmModal from '&/ConfirmModal.vue';
  import FormModal from '&/FormModal.vue';
  import LoadingMessage from '&/LoadingMessage.vue';
  import Modal from '&/Modal.vue';

  // In-House Modules
  import Cumulonimbus from 'cumulonimbus-wrapper';
  import infoIcon from '!/images/info.svg';
  import plusIcon from '!/images/plus.svg';
  import toDateString from '#/toDateString.js';
  import { useFuzzyTimeString } from '#/time.js';

  // Store Modules
  import { secondFactorsStore } from '$/user-space/secondFactors.js';
  import { toastStore } from '$/toast.js';
  import { userStore } from '$/user.js';

  // External Modules
  import { ref, onMounted, computed } from 'vue';
  import QRCode from 'qrcode';
  import { startRegistration } from '@simplewebauthn/browser';

  const secondFactors = secondFactorsStore(),
    toast = toastStore(),
    user = userStore(),
    selected = ref<string[]>([]),
    selectedFactor = ref<Cumulonimbus.Data.SecondFactor | null>(null),
    selectedFactorFuzzyLastUsedAt = computed(() =>
      selectedFactor.value?.usedAt
        ? useFuzzyTimeString(ref(new Date(selectedFactor.value.usedAt))).value
        : 'Not yet...',
    ),
    factorTypeToRegister = ref<'totp' | 'webauthn' | 'backup' | null>(null),
    registrationData = ref<
      | Cumulonimbus.Data.SecondFactorTOTPRegistration
      | Cumulonimbus.Data.SecondFactorWebAuthnRegistration
      | null
    >(null),
    registrationTimeoutDate = computed(
      () => new Date(registrationData.value?.exp!),
    ),
    registrationTimeout = useFuzzyTimeString(registrationTimeoutDate),
    registrationCompleteData = ref<
      | Cumulonimbus.Data.SecondFactorRegisterSuccess
      | Cumulonimbus.Data.SecondFactorBackupRegisterSuccess
      | null
    >(null),
    totpRegisterUrl = ref<string | null>(null),
    qrCode = ref<string | null>(null),
    page = ref(0),
    manageSecondFactorModal = ref<InstanceType<typeof ConfirmModal>>(),
    confirmDeleteMultipleModal = ref<InstanceType<typeof FormModal>>(),
    confirmDeleteModal = ref<InstanceType<typeof FormModal>>(),
    deleteAllSecondFactorsModal = ref<InstanceType<typeof FormModal>>(),
    registerNewSecondFactorModal = ref<InstanceType<typeof Modal>>(),
    secondFactorPasswordModal = ref<InstanceType<typeof FormModal>>(),
    secondFactorRegistrationModal = ref<InstanceType<typeof FormModal>>(),
    backupCodesModal = ref<InstanceType<typeof Modal>>();

  async function fetchSecondFactors() {
    window.scrollTo(0, 0);
    try {
      await secondFactors.getSecondFactors(page.value);
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  function toggleSelection(secondFactorId: string) {
    if (selected.value.includes(secondFactorId)) {
      selected.value = selected.value.filter((id) => id !== secondFactorId);
    } else {
      selected.value.push(secondFactorId);
    }
  }

  async function selectAndAskDelete(secondFactorId: string) {
    selectedFactor.value = (
      await user.client!.getSelfSecondFactor(secondFactorId)
    ).result;
    confirmDeleteModal.value?.show();
  }

  async function onSecondFactorClick(
    secondFactor: Pick<Cumulonimbus.Data.SecondFactor, 'id' | 'name'>,
  ) {
    selectedFactor.value = (
      await user.client!.getSelfSecondFactor(secondFactor.id)
    ).result;

    manageSecondFactorModal.value?.show();
  }

  onMounted(fetchSecondFactors);

  async function deleteSecondFactor({ password }: { password: string }) {
    try {
      const result = await secondFactors.deleteSecondFactor(
        selectedFactor.value!.id,
        password,
      );
      if (result) {
        toast.show('Second factor deleted.');
        confirmDeleteModal.value?.hide();
        await fetchSecondFactors();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  async function deleteSecondFactors({ password }: { password: string }) {
    try {
      const count = await secondFactors.deleteSecondFactors(
        selected.value,
        password,
      );
      if (count >= 0) {
        toast.show(`Deleted ${count} second factor${count !== 1 ? 's' : ''}.`);
        confirmDeleteMultipleModal.value?.hide();
        cancelSelection();
        await fetchSecondFactors();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  async function deleteAllSecondFactors({ password }: { password: string }) {
    try {
      const count = await secondFactors.deleteAllSecondFactors(password);
      if (count >= 0) {
        toast.show(
          `Deleted all ${count} second factor${count !== 1 ? 's' : ''}.`,
        );
        deleteAllSecondFactorsModal.value?.hide();
        await fetchSecondFactors();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  async function manageSecondFactor(choice: boolean) {
    await manageSecondFactorModal.value?.hide();
    if (choice) {
      confirmDeleteModal.value?.show();
    }
  }

  function cancelSelection() {
    selected.value = [];
  }

  async function beginTOTPRegistration() {
    factorTypeToRegister.value = 'totp';
    await registerNewSecondFactorModal.value?.hide();
    await secondFactorPasswordModal.value?.show();
  }

  async function beginWebAuthnRegistration() {
    factorTypeToRegister.value = 'webauthn';
    await registerNewSecondFactorModal.value?.hide();
    await secondFactorPasswordModal.value?.show();
  }

  async function beginRegenerateBackupCodes() {
    factorTypeToRegister.value = 'backup';
    await secondFactorPasswordModal.value?.show();
  }

  async function registerNewSecondFactor({ password }: { password: string }) {
    try {
      switch (factorTypeToRegister.value) {
        case 'totp':
          if (
            (registrationData.value =
              await secondFactors.beginTOTPRegistration(password))
          ) {
            await secondFactorPasswordModal.value?.hide();
            totpRegisterUrl.value = `otpauth://totp/${
              user.account!.user.username
            }?secret=${registrationData.value.secret}&algorithm=${
              registrationData.value.algorithm
            }&digits=${registrationData.value.digits}&period=${
              registrationData.value.period
            }&issuer=Cumulonimbus`;
            // Generate QR Code
            qrCode.value = await QRCode.toDataURL(totpRegisterUrl.value);
            await secondFactorRegistrationModal.value?.show();
          }
          break;
        case 'webauthn':
          if (
            (registrationData.value =
              await secondFactors.beginWebAuthnRegistration(password))
          ) {
            await secondFactorPasswordModal.value?.hide();
            await secondFactorRegistrationModal.value?.show();
          }
          break;
        case 'backup':
          if (
            (registrationCompleteData.value =
              await secondFactors.regenerateBackupCodes(password))
          ) {
            await secondFactorPasswordModal.value?.hide();
            await backupCodesModal.value?.show();
          }
          break;
        default:
          toast.show("You're are ddumb.");
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  async function completeSecondFactorRegistration({
    code,
    name,
  }: { name: string } & {
    code: string;
    response: undefined;
  }) {
    let didError = false;
    try {
      switch (registrationData.value!.type) {
        case 'totp':
          if (!code) {
            throw new Error('No code provided.');
          }
          try {
            registrationCompleteData.value =
              await secondFactors.completeTOTPRegistration(
                registrationData.value!.token,
                name,
                code,
              );
          } catch (e) {
            didError = true;
            console.error(e);
          }
          break;
        case 'webauthn':
          try {
            const response = await startRegistration({
              optionsJSON: registrationData.value!,
            });
            if (!response) {
              throw new Error('No response provided.');
            }
            registrationCompleteData.value =
              await secondFactors.completeWebAuthnRegistration(
                registrationData.value!.token,
                name,
                response,
              );
          } catch (e) {
            didError = true;
            console.error(e);
          }
          break;
        default:
          throw new Error('Invalid factor type to register.');
      }
      await fetchSecondFactors();
      // If we didn't error, we can hide the modal and clear the data.
      if (!didError) {
        await secondFactorRegistrationModal.value?.hide();
        factorTypeToRegister.value = null;
        registrationData.value = null;
        if (registrationCompleteData.value?.codes) {
          backupCodesModal.value?.show();
        }
      } else {
        toast.clientError();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  function closeBackupCodesModal() {
    backupCodesModal.value?.hide();
    registrationCompleteData.value = null;
  }

  function saveBackupCodes() {
    const blob = new Blob([registrationCompleteData.value!.codes!.join('\n')], {
      type: 'text/plain',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cumulonimbus-backup-codes_${user.account!.user.username}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function printBackupCodes() {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.writeln(
        `<pre>${registrationCompleteData.value!.codes!.join('\n')}</pre>`,
      );
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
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

  :deep(.factor-name) {
    min-width: 0;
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
    :deep(.factor-id) {
      display: none;
    }
  }
</style>
