<template>
  <div class="setup-guide content">
    <LoadingMessage v-if="instruction.loading && !instruction.data" spinner />

    <div v-else-if="instruction.errored && !instruction.data" class="nudge">
      <h2>Something went wrong.</h2>
      <button type="button" @click="fetchInstruction">Retry</button>
    </div>

    <ol
      v-else-if="instruction.data"
      class="steps"
      aria-label="Setup steps"
    >
      <li
        v-for="(step, index) in instruction.data.steps"
        :key="index"
        class="step"
      >
        <div class="step-badge" aria-hidden="true">{{ index + 1 }}</div>
        <div class="step-body">
          <h3 class="step-title">{{ stepTitle(step, index) }}</h3>
          <p class="step-content">{{ step.content }}</p>

          <Code
            v-if="stepHighlight(step)"
            copy
            allow-wrapping
            :raw-text="stepHighlight(step)"
          />

          <div v-if="step.file" class="file-preview">
            <p class="file-name">
              {{ step.file.name }}
            </p>
            <Code copy allow-wrapping :raw-text="filePreview(step)" />
            <p v-if="fileIncludesToken(step)" class="file-note">
              Your token will be added to the downloaded file.
            </p>
          </div>

          <div v-if="isActionable(step)" class="step-actions">
            <button
              type="button"
              :disabled="!session && needsSession(step)"
              @click="stepClick(index)"
            >
              {{ actionLabel(step) }}
            </button>
          </div>
        </div>
      </li>
    </ol>

    <FormModal
      title="Verify Your Identity"
      ref="verifyIdentityModal"
      @cancel="cancelVerify"
      @submit="verifyIdentity"
      :disabled="processing"
    >
      <p>Please login again to verify your identity.</p>
      <p>
        Name what your new
        {{ instruction.data ? instruction.data.name : 'thing' }}
        will be called.
      </p>
      <input
        type="text"
        :placeholder="`${
          instruction.data ? instruction.data.name : 'thing'
        } on ${OS}`"
        autocomplete="off"
        name="name"
        required
        :disabled="processing"
      />
      <br />
      <input
        hidden
        type="text"
        autocomplete="username"
        name="username"
        :value="user.account?.user.username"
      />
      <input
        type="password"
        placeholder="Password"
        autocomplete="current-password"
        name="password"
        required
        :disabled="processing"
      />
    </FormModal>
  </div>
</template>

<script lang="ts" setup>
  // Vue Components
  import Code from '&/Code.vue';
  import FormModal from '&/FormModal.vue';
  import LoadingMessage from '&/LoadingMessage.vue';

  // In-House Modules
  import Cumulonimbus from 'cumulonimbus-wrapper';
  import useBackWithFallback from '#/useBackWithFallback.js';
  import downloadBlob from '#/downloadBlob.js';

  // Store Modules
  import { instructionStore } from '$/user-space/instruction.js';
  import { toastStore } from '$/toast.js';
  import { sessionsStore } from '$/user-space/sessions.js';
  import { userStore } from '$/user.js';

  // External Modules
  import { ref, onMounted } from 'vue';
  import { useClipboard } from '@vueuse/core';
  import { useRouter } from 'vue-router';

  const instruction = instructionStore(),
    user = userStore(),
    toast = toastStore(),
    router = useRouter(),
    sessions = sessionsStore(),
    { copy } = useClipboard(),
    backWithFallback = useBackWithFallback(),
    session = ref<string>(),
    processing = ref(false),
    verifyIdentityModal = ref<InstanceType<typeof FormModal>>(),
    OS = ref<string>(
      (navigator as any).userAgentData
        ? (navigator as any).userAgentData.platform
        : navigator.platform,
    );

  const Actions = Cumulonimbus.InstructionStepActions;

  function isActionable(step: Cumulonimbus.Data.InstructionStep): boolean {
    return (
      step.action === Actions.COPY_TOKEN_TO_CLIPBOARD ||
      step.action === Actions.DOWNLOAD_CONFIG_FILE ||
      step.action === Actions.OPEN_URL
    );
  }

  function needsSession(step: Cumulonimbus.Data.InstructionStep): boolean {
    return (
      step.action === Actions.COPY_TOKEN_TO_CLIPBOARD ||
      step.action === Actions.DOWNLOAD_CONFIG_FILE
    );
  }

  function stepTitle(
    step: Cumulonimbus.Data.InstructionStep,
    index: number,
  ): string {
    switch (step.action) {
      case Actions.COPY_TOKEN_TO_CLIPBOARD:
        return 'Copy your token';
      case Actions.DOWNLOAD_CONFIG_FILE:
        return step.file?.name
          ? `Download ${step.file.name}`
          : 'Download the configuration file';
      case Actions.OPEN_URL:
        return 'Open this link';
      default:
        return `Step ${index + 1}`;
    }
  }

  function actionLabel(step: Cumulonimbus.Data.InstructionStep): string {
    switch (step.action) {
      case Actions.COPY_TOKEN_TO_CLIPBOARD:
        return 'Copy token';
      case Actions.DOWNLOAD_CONFIG_FILE:
        return step.file?.name ? `Download ${step.file.name}` : 'Download file';
      case Actions.OPEN_URL:
        return 'Open link';
      default:
        return 'Continue';
    }
  }

  function stepHighlight(
    step: Cumulonimbus.Data.InstructionStep,
  ): string | undefined {
    if (step.url) return step.url;
    if (step.file) return undefined;

    const url = step.content.match(/https?:\/\/[^\s]+/);
    if (url) return url[0];

    const afterColon = step.content.match(/:\s*(\S+)\s*$/);
    if (afterColon) return afterColon[1];

    const afterIs = step.content.match(/\bis\s+(\S+)\s*$/i);
    if (afterIs) return afterIs[1];

    return undefined;
  }

  function fileIncludesToken(step: Cumulonimbus.Data.InstructionStep): boolean {
    return step.file?.content.includes('{{token}}') ?? false;
  }

  function filePreview(step: Cumulonimbus.Data.InstructionStep): string {
    const content = step.file?.content ?? '';
    try {
      return JSON.stringify(JSON.parse(content), null, 2);
    } catch {
      return content;
    }
  }

  async function fetchInstruction() {
    try {
      const status = await instruction.getInstruction(
        router.currentRoute.value.query.id as string,
      );
      if (!status) {
        // Stay on the page when a retryable error occurred (e.g. rate limit).
        // Only go back if the guide itself is missing or unavailable.
        if (instruction.errored) return;
        await backWithFallback('/dashboard/setup-guides', true);
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  onMounted(() => {
    verifyIdentityModal.value!.show();

    fetchInstruction();
  });

  async function cancelVerify() {
    await verifyIdentityModal.value!.hide();
    backWithFallback('/dashboard/setup-guides', true);
  }

  async function stepClick(index: number) {
    const step = instruction.data?.steps[index];

    if (!step) {
      toast.clientError();
      return;
    }

    switch (step?.action) {
      case Cumulonimbus.InstructionStepActions.COPY_TOKEN_TO_CLIPBOARD:
        copy(session.value!);
        toast.show('Copied to clipboard.');
        break;
      case Cumulonimbus.InstructionStepActions.DOWNLOAD_CONFIG_FILE:
        await getSetupFile(step);
        break;
      case Cumulonimbus.InstructionStepActions.OPEN_URL:
        window.open(step.url, '_blank');
        break;
      case Cumulonimbus.InstructionStepActions.NOOP:
      default:
        break;
    }
  }

  async function getSetupFile(step: Cumulonimbus.Data.InstructionStep) {
    if (!step.file) {
      toast.clientError();
      return;
    }

    const setupFileData = step.file.content.replace(
      '{{token}}',
      session.value!,
    );
    downloadBlob(setupFileData, step.file.name, 'text/plain');
  }

  async function verifyIdentity(data: { name: string; password: string }) {
    processing.value = true;
    try {
      const status = await sessions.createScopedSession(
        data.name,
        Cumulonimbus.PermissionFlags.UPLOAD_FILE,
        data.password,
        true,
      );
      if (status !== null) {
        session.value = status;
        try {
          await verifyIdentityModal.value?.hide();
        } catch (error) {
          console.error(error);
        }
      } else {
        toast.clientError();
      }
    } catch (error) {
      console.error(error);
      toast.clientError();
    } finally {
      processing.value = false;
    }
  }
</script>

<style scoped>
  .setup-guide {
    max-width: 48rem;
    padding-block: clamp(1.5rem, 3vw, 2.5rem) clamp(3.5rem, 8vw, 6.5rem);
    color: var(--look-page-text);
    transition: color var(--theme-switch-time) ease;
  }

  .nudge {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.35rem;
    padding: 0.5rem 0 1rem;
  }

  .steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
  }

  .step {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    padding: 1.25rem 0;
    border-top: 0.5px solid var(--look-page-text);
    transition: border-color var(--theme-switch-time) ease;
  }

  .step:first-child {
    border-top-width: 1px;
  }

  .step:last-child {
    border-bottom: 1px solid var(--look-page-text);
  }

  .step-badge {
    flex: none;
    display: grid;
    place-items: center;
    width: 2rem;
    height: 2rem;
    margin-top: 0.1rem;
    border-radius: 999px;
    background: var(--look-page-card);
    color: var(--look-page-text);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    transition:
      background var(--theme-switch-time) ease,
      color var(--theme-switch-time) ease;
  }

  .step-body {
    min-width: 0;
    flex: 1;
  }

  .step-title {
    font-size: 1.15rem;
    font-weight: 700;
    line-height: 1.3;
    margin: 0 0 0.35rem;
  }

  .step-content {
    margin: 0;
    line-height: 1.5;
  }

  .file-preview,
  .step-body :deep(.code-container) {
    margin-top: 0.75rem;
  }

  /* Code.vue's `width: max-content` rule is more specific than
     `.allow-wrapping pre`, so wrapping never kicks in there. */
  .step-body :deep(.code-container.allow-wrapping:not(.inline) pre) {
    width: auto;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  /* Keep long lines out from under the copy button. */
  .step-body :deep(.code-container:has(.copy-button-container)) {
    padding-right: 3.5rem;
  }

  .file-name {
    margin: 0 0 0.4rem;
    font-weight: 600;
  }

  .file-note {
    margin: 0.5rem 0 0;
    font-size: 0.95rem;
    opacity: 0.8;
  }

  .step-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.85rem;
  }

  .step-actions button {
    margin: 0;
  }

  @media (max-width: 32rem) {
    .step {
      gap: 0.75rem;
      padding: 1rem 0;
    }

    .step-badge {
      width: 1.75rem;
      height: 1.75rem;
      font-size: 0.9rem;
    }

    .step-title {
      font-size: 1.05rem;
    }
  }
</style>
