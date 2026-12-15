<template>
  <div class="header-container">
    <button @click="restoreModal?.show()">Restore Endpoints</button>
  </div>

  <EmphasizedBox>
    <template v-if="killSwitches.data">
      <Switch
        v-for="sw in killSwitches.data.items"
        :title="`Endpoints guarded by ${sw.name
          .toLowerCase()
          .split('_')
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')} are ${sw.state ? 'not' : 'currently'} available.`"
        @defer="
          (event, cancelDefer) => handleKillSwitchToggle(sw, event, cancelDefer)
        "
        :checked="!sw.state"
      >
        {{
          sw.name
            .toLowerCase()
            .split('_')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
        }}
      </Switch>
    </template>
    <LoadingMessage spinner v-else />
  </EmphasizedBox>

  <FormModal
    ref="formModal"
    title="Toggle KillSwitch?"
    :disabled="killSwitches.loading"
    @submit="commitKillSwitchToggle"
    @cancel="cancelKillSwitchToggle"
  >
    <p>
      {{ selectedKillSwitch?.state ? 'Enabling' : 'Disabling' }}
      <Code :raw-text="selectedKillSwitchFriendlyName" inline /> will
      {{ selectedKillSwitch?.state ? 'ENABLE' : 'DISABLE' }} all endpoints
      guarded by it for standard users.
    </p>
    <br />
    <p> Please enter your password to confirm this action. </p>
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
      :disabled="killSwitches.loading"
    />
  </FormModal>
  <FormModal
    ref="restoreModal"
    title="Restore All Endpoints"
    :disabled="killSwitches.loading"
    @submit="disableAllKillSwitches"
  >
    <p> Are you sure you want to restore all endpoints? </p>
    <br />
    <p> Please enter your password to confirm this action. </p>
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
      :disabled="killSwitches.loading"
    />
  </FormModal>
</template>

<script lang="ts" setup>
  // Vue Components
  import Code from '&/Code.vue';
  import FormModal from '&/FormModal.vue';
  import LoadingMessage from '&/LoadingMessage.vue';
  import Switch from '&/Switch.vue';
  import EmphasizedBox from '&/EmphasizedBox.vue';

  // In-House Modules
  import Cumulonimbus from 'cumulonimbus-wrapper';

  // Store Modules
  import { userStore } from '$/user.js';
  import { killSwitchesStore } from '$/staff-space/killswitches.js';
  import { toastStore } from '$/toast.js';

  // External Modules
  import { ref, computed, onMounted } from 'vue';

  const killSwitches = killSwitchesStore(),
    toast = toastStore(),
    user = userStore(),
    selectedKillSwitch = ref<Cumulonimbus.Data.KillSwitch | null>(null),
    selectedKillSwitchFriendlyName = computed(
      () =>
        selectedKillSwitch.value?.name
          .toLowerCase()
          .split('_')
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ') ?? '',
    ),
    cancelDeferFunc = ref<() => void>(),
    formModal = ref<InstanceType<typeof FormModal>>(),
    restoreModal = ref<InstanceType<typeof FormModal>>();

  async function fetchKillSwitchesState() {
    try {
      await killSwitches.getKillSwitches();
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  onMounted(fetchKillSwitchesState);

  async function handleKillSwitchToggle(
    killSwitch: Cumulonimbus.Data.KillSwitch,
    _: MouseEvent,
    cancelDefer: () => void,
  ) {
    selectedKillSwitch.value = killSwitch;
    cancelDeferFunc.value = cancelDefer;
    formModal.value?.show();
  }

  async function commitKillSwitchToggle({ password }: { password: string }) {
    if (!selectedKillSwitch.value) {
      toast.clientError();
      cancelKillSwitchToggle();
      return;
    }
    try {
      if (selectedKillSwitch.value.state) {
        if (
          await killSwitches.disableKillSwitch(
            selectedKillSwitch.value.id,
            password,
          )
        ) {
          toast.show(`Enabled ${selectedKillSwitch.value.name} endpoints.`);
          formModal.value?.hide();
        }
      } else {
        if (
          await killSwitches.enableKillSwitch(
            selectedKillSwitch.value.id,
            password,
          )
        ) {
          toast.show(`Disabled ${selectedKillSwitch.value.name} endpoints.`);
          formModal.value?.hide();
        }
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
      cancelKillSwitchToggle();
    }
  }

  async function disableAllKillSwitches({ password }: { password: string }) {
    try {
      if (await killSwitches.disableAllKillSwitches(password)) {
        toast.show(
          'Disabled all kill switches. All endpoints are now accessible.',
        );
        restoreModal.value?.hide();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  async function cancelKillSwitchToggle() {
    if (cancelDeferFunc.value) {
      cancelDeferFunc.value();
      cancelDeferFunc.value = undefined;
    }
  }
</script>

<style scoped>
  .switch-container {
    text-align: left;
    border: 1px solid var(--ui-border);
    border-width: 1px 0;
  }

  .switch-container:first-child {
    border-top-width: 0;
  }

  .switch-container:last-child {
    border-bottom-width: 0;
  }

  .header-container {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 1rem;
  }

  .header-container button {
    margin: 0;
  }
</style>
