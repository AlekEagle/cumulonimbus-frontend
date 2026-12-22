<template>
  <div class="dashboard content">
    <nav class="dashboard-links">
      <button @click="displayLogLevelModal">Log Level</button>
    </nav>
  </div>

  <FormModal
    ref="logLevelModal"
    title="Change Log Level"
    :disabled="utilities.loading"
    @submit="changeLogLevel"
  >
    <template v-if="!utilities.errored">
      <LoadingMessage spinner v-if="utilities.loading" />
      <div v-else>
        <p
          >Current Log Level:
          <Code inline :raw-text="utilities.logLevelData!.name"
        /></p>
        <Select v-model="dummyLogLevel" name="logLevel">
          <option
            v-for="logLevel in Cumulonimbus.LogLevel"
            :key="logLevel"
            :value="logLevel"
            v-text="logLevel"
          />
        </Select>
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
          autocomplete="off"
          required
        />
      </div>
    </template>
    <template v-else>
      <p>Whoops! Something went wrong.</p>
      <button @click="utilities.getLogLevel">Retry</button>
    </template>
  </FormModal>
</template>

<script lang="ts" setup>
  // Vue Components
  import Code from '&/Code.vue';
  import FormModal from '&/FormModal.vue';
  import LoadingMessage from '&/LoadingMessage.vue';
  import Select from '&/Select.vue';

  // In-House Modules
  import Cumulonimbus from 'cumulonimbus-wrapper';

  // Store Modules
  import { userStore } from '$/user.js';
  import { toastStore } from '$/toast.js';
  import { utilitiesStore } from '$/staff-space/utilities.js';

  // External Modules
  import { ref } from 'vue';

  const user = userStore(),
    utilities = utilitiesStore(),
    toast = toastStore(),
    logLevelModal = ref<InstanceType<typeof FormModal>>(),
    dummyLogLevel = ref<Cumulonimbus.LogLevel>();

  async function displayLogLevelModal() {
    if (!utilities.logLevelData)
      utilities.getLogLevel().then(() => {
        dummyLogLevel.value = utilities.logLevelData!
          .name as Cumulonimbus.LogLevel;
      });

    await logLevelModal.value?.show();
  }

  async function changeLogLevel(res: { password: string }) {
    if (await utilities.setLogLevel(dummyLogLevel.value!, res.password)) {
      toast.show('Log level changed successfully.');
      logLevelModal.value?.hide();
    }
  }
</script>

<style scoped>
  .dashboard {
    padding-block: clamp(2rem, 5vw, 4rem) clamp(3.5rem, 8vw, 6.5rem);
    color: var(--look-page-text);
    transition: color var(--theme-switch-time) ease;
  }

  .dashboard-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 0.75rem;
    margin: 1.5rem 0 2.5rem;
  }
</style>
