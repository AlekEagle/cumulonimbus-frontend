<template>
  <div class="setup-guide content">
    <LoadingMessage v-if="instruction.loading && !instruction.data" spinner />

    <div v-else-if="instruction.errored && !instruction.data" class="nudge">
      <h2>Something went wrong.</h2>
      <button type="button" @click="fetchInstruction">Retry</button>
    </div>

    <form v-else-if="instruction.data" class="editor" @submit.prevent="save">
      <fieldset :disabled="saving" class="guide-details">
        <h2 class="section-title">Guide details</h2>
        <dl v-if="instruction.data" class="guide-meta">
          <div>
            <dt>ID</dt>
            <dd>
              <Code inline :raw-text="instruction.data.id" />
            </dd>
          </div>
          <div>
            <dt>Created</dt>
            <dd>{{ formatDate(instruction.data.createdAt) }}</dd>
          </div>
          <div>
            <dt>Last updated</dt>
            <dd>{{ formatDate(instruction.data.updatedAt) }}</dd>
          </div>
        </dl>

        <div class="field">
          <label for="guide-name">Display name</label>
          <input
            id="guide-name"
            v-model="draft.name"
            type="text"
            name="name"
            autocomplete="off"
            required
          />
        </div>

        <div class="field">
          <label for="guide-description">Description</label>
          <textarea
            id="guide-description"
            v-model="draft.description"
            name="description"
            autocomplete="off"
            required
            rows="3"
          />
        </div>
      </fieldset>

      <fieldset
        class="steps-section"
        :disabled="saving"
        aria-labelledby="steps-title"
      >
        <div class="steps-header">
          <h2 id="steps-title" class="section-title">Steps</h2>
          <button type="button" :disabled="saving" @click="addStep">
            Add step
          </button>
        </div>

        <p v-if="draft.steps.length === 0" class="nudge-copy">
          This guide has no steps yet. Add one to get started.
        </p>

        <ol v-else class="steps" aria-label="Setup guide steps">
          <li v-for="(step, index) in draft.steps" :key="step.key" class="step">
            <div class="step-badge" aria-hidden="true">{{ index + 1 }}</div>
            <div class="step-body">
              <div class="step-toolbar">
                <h3 class="step-title">Step {{ index + 1 }}</h3>
                <div class="step-controls">
                  <button
                    type="button"
                    :disabled="saving || index === 0"
                    :aria-label="`Move step ${index + 1} up`"
                    @click="moveStep(index, -1)"
                  >
                    Move up
                  </button>
                  <button
                    type="button"
                    :disabled="saving || index === draft.steps.length - 1"
                    :aria-label="`Move step ${index + 1} down`"
                    @click="moveStep(index, 1)"
                  >
                    Move down
                  </button>
                  <button
                    type="button"
                    class="dangerous"
                    :disabled="saving"
                    :aria-label="`Remove step ${index + 1}`"
                    @click="removeStep(index)"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div class="field">
                <label>
                  Action
                  <Select v-model="step.action" :disabled="saving">
                    <option
                      v-for="option in actionOptions"
                      :key="option.value"
                      :value="option.value"
                    >
                      {{ option.label }}
                    </option>
                  </Select>
                </label>
              </div>

              <div class="field">
                <label :for="`step-${index}-content`">Instruction text</label>
                <textarea
                  :id="`step-${index}-content`"
                  v-model="step.content"
                  name="content"
                  autocomplete="off"
                  required
                  rows="3"
                  placeholder="All you have to do is…"
                  :disabled="saving"
                />
              </div>

              <div v-if="step.action === Actions.OPEN_URL" class="field">
                <label :for="`step-${index}-url`">URL to open</label>
                <input
                  :id="`step-${index}-url`"
                  v-model="step.url"
                  type="url"
                  name="url"
                  autocomplete="off"
                  required
                  placeholder="https://"
                  :disabled="saving"
                />
              </div>

              <div
                v-if="step.action === Actions.DOWNLOAD_CONFIG_FILE"
                class="file-fields"
              >
                <div class="field">
                  <label :for="`step-${index}-filename`">File name</label>
                  <input
                    :id="`step-${index}-filename`"
                    v-model="step.fileName"
                    type="text"
                    name="filename"
                    autocomplete="off"
                    required
                    placeholder="config.json"
                    :disabled="saving"
                  />
                </div>
                <div class="field">
                  <label :for="`step-${index}-file-content`">
                    File content
                  </label>
                  <p class="field-hint">
                    Use
                    <Code inline :raw-text="tokenPlaceholder" />
                    where the user's token should be injected when they download
                    this file.
                  </p>
                  <textarea
                    :id="`step-${index}-file-content`"
                    v-model="step.fileContent"
                    class="file-content"
                    name="fileContent"
                    autocomplete="off"
                    required
                    rows="10"
                    placeholder="File contents"
                    :disabled="saving"
                    spellcheck="false"
                  />
                </div>
              </div>
            </div>
          </li>
        </ol>

        <button
          type="button"
          class="add-step-footer"
          :disabled="saving"
          @click="addStep"
        >
          Add step
        </button>
      </fieldset>

      <div class="save-bar" :class="{ dirty: isDirty }">
        <p class="save-status" aria-live="polite">
          <template v-if="saving">Saving…</template>
          <template v-else-if="isDirty">You have unsaved changes.</template>
          <template v-else-if="justSaved">All changes saved.</template>
          <template v-else>No unsaved changes.</template>
        </p>
        <div class="save-actions">
          <button
            type="button"
            :disabled="!isDirty || saving"
            @click="discardChanges"
          >
            Discard
          </button>
          <button type="submit" :disabled="!isDirty || saving || !isValid">
            Save changes
          </button>
        </div>
      </div>

      <div class="danger-zone">
        <h2 class="section-title">Delete guide</h2>
        <p>This cannot be undone.</p>
        <button
          type="button"
          class="dangerous"
          :disabled="saving"
          @click="deleteSetupGuideModal!.show()"
        >
          Delete this setup guide
        </button>
      </div>
    </form>

    <ConfirmModal
      ref="deleteSetupGuideModal"
      @submit="confirmDeleteSetupGuide"
      title="Are you sure?"
    >
      <p>Are you sure you want to delete {{ instruction.data?.name }}?</p>
    </ConfirmModal>
  </div>
</template>

<script lang="ts" setup>
  // Vue Components
  import Code from '&/Code.vue';
  import ConfirmModal from '&/ConfirmModal.vue';
  import LoadingMessage from '&/LoadingMessage.vue';
  import Select from '&/Select.vue';

  // In-House Modules
  import useBackWithFallback from '#/useBackWithFallback.js';
  import Cumulonimbus from 'cumulonimbus-wrapper';
  import toDateString from '#/toDateString.js';

  // Store Modules
  import { instructionStore } from '$/staff-space/instruction.js';
  import { instructionsStore } from '$/staff-space/instructions.js';
  import { toastStore } from '$/toast.js';

  // External Modules
  import { computed, onMounted, reactive, ref, watch } from 'vue';
  import { onBeforeRouteLeave, useRouter } from 'vue-router';

  type DraftStep = {
    key: string;
    action: Cumulonimbus.InstructionStepActions;
    content: string;
    url: string;
    fileName: string;
    fileContent: string;
  };

  type Draft = {
    name: string;
    description: string;
    steps: DraftStep[];
  };

  const Actions = Cumulonimbus.InstructionStepActions,
    tokenPlaceholder = '{{token}}';

  const actionOptions: {
    value: Cumulonimbus.InstructionStepActions;
    label: string;
  }[] = [
    { value: Actions.NOOP, label: 'No action' },
    {
      value: Actions.COPY_TOKEN_TO_CLIPBOARD,
      label: 'Copy token to clipboard',
    },
    {
      value: Actions.DOWNLOAD_CONFIG_FILE,
      label: 'Download config file',
    },
    { value: Actions.OPEN_URL, label: 'Open a URL' },
  ];

  const router = useRouter(),
    toast = toastStore(),
    instruction = instructionStore(),
    instructions = instructionsStore(),
    backWithFallback = useBackWithFallback(),
    deleteSetupGuideModal = ref<InstanceType<typeof ConfirmModal>>(),
    saving = ref(false),
    justSaved = ref(false),
    stepKey = ref(0),
    draft = reactive<Draft>({
      name: '',
      description: '',
      steps: [],
    });

  function nextKey(): string {
    stepKey.value += 1;
    return `step-${stepKey.value}`;
  }

  function emptyStep(): DraftStep {
    return {
      key: nextKey(),
      action: Actions.NOOP,
      content: '',
      url: '',
      fileName: '',
      fileContent: '',
    };
  }

  function stepsToDraft(
    steps: Cumulonimbus.Data.InstructionStep[],
  ): DraftStep[] {
    return steps.map((step) => ({
      key: nextKey(),
      action: step.action,
      content: step.content,
      url: step.url ?? '',
      fileName: step.file?.name ?? '',
      fileContent: step.file?.content ?? '',
    }));
  }

  function toApiSteps(): Cumulonimbus.Data.InstructionStep[] {
    return draft.steps.map((step) => {
      const result: Cumulonimbus.Data.InstructionStep = {
        action: step.action,
        content: step.content,
      };
      if (step.action === Actions.OPEN_URL) {
        result.url = step.url;
      }
      if (step.action === Actions.DOWNLOAD_CONFIG_FILE) {
        result.file = {
          name: step.fileName,
          content: step.fileContent,
        };
      }
      return result;
    });
  }

  function hydrateDraft(data: Cumulonimbus.Data.Instruction) {
    draft.name = data.name;
    draft.description = data.description;
    draft.steps = stepsToDraft(data.steps);
    justSaved.value = false;
  }

  function snapshotOfDraft() {
    return JSON.stringify({
      name: draft.name,
      description: draft.description,
      steps: toApiSteps(),
    });
  }

  function snapshotOfSaved() {
    const data = instruction.data;
    if (!data) return '';
    return JSON.stringify({
      name: data.name,
      description: data.description,
      steps: data.steps.map((step) => {
        const result: Cumulonimbus.Data.InstructionStep = {
          action: step.action,
          content: step.content,
        };
        if (step.action === Actions.OPEN_URL) {
          result.url = step.url;
        }
        if (step.action === Actions.DOWNLOAD_CONFIG_FILE && step.file) {
          result.file = step.file;
        }
        return result;
      }),
    });
  }

  const isDirty = computed(
    () => !!instruction.data && snapshotOfDraft() !== snapshotOfSaved(),
  );

  const isValid = computed(() => {
    if (!draft.name.trim() || !draft.description.trim()) return false;
    return draft.steps.every((step) => {
      if (!step.content.trim()) return false;
      if (step.action === Actions.OPEN_URL && !step.url.trim()) return false;
      if (step.action === Actions.DOWNLOAD_CONFIG_FILE) {
        if (!step.fileName.trim() || !step.fileContent.trim()) return false;
      }
      return true;
    });
  });

  watch(
    () => instruction.data,
    (data) => {
      if (data) hydrateDraft(data);
    },
    { immediate: true },
  );

  watch(isDirty, (dirty) => {
    if (dirty) justSaved.value = false;
  });

  function formatDate(value: string) {
    return toDateString(new Date(value));
  }

  function addStep() {
    draft.steps.push(emptyStep());
  }

  function removeStep(index: number) {
    draft.steps.splice(index, 1);
  }

  function moveStep(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= draft.steps.length) return;
    const steps = draft.steps;
    const [removed] = steps.splice(index, 1);
    steps.splice(target, 0, removed);
  }

  function discardChanges() {
    if (instruction.data) hydrateDraft(instruction.data);
  }

  async function fetchInstruction() {
    const id = router.currentRoute.value.query.id as string | undefined;
    if (!id) {
      toast.show('This setup guide does not exist.');
      await backWithFallback('/staff/setup-guides', true);
      return;
    }
    try {
      const status = await instruction.getInstruction(id);
      if (!status && instruction.errored === false) {
        await backWithFallback('/staff/setup-guides', true);
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  onMounted(fetchInstruction);

  onBeforeRouteLeave(() => {
    if (isDirty.value && !saving.value) {
      return window.confirm(
        'You have unsaved changes. Leave this page and discard them?',
      );
    }
    return true;
  });

  async function save() {
    if (!instruction.data || !isValid.value || saving.value) return;
    saving.value = true;
    try {
      if (draft.name.trim() !== instruction.data.name) {
        const status = await instruction.updateInstructionDisplayName(
          draft.name.trim(),
        );
        if (!status) return;
      }
      if (draft.description.trim() !== instruction.data.description) {
        const status = await instruction.updateInstructionDescription(
          draft.description.trim(),
        );
        if (!status) return;
      }
      if (
        JSON.stringify(toApiSteps()) !==
        JSON.stringify(
          instruction.data.steps.map((step) => {
            const result: Cumulonimbus.Data.InstructionStep = {
              action: step.action,
              content: step.content,
            };
            if (step.action === Actions.OPEN_URL) result.url = step.url;
            if (step.action === Actions.DOWNLOAD_CONFIG_FILE && step.file) {
              result.file = step.file;
            }
            return result;
          }),
        )
      ) {
        const status = await instruction.updateInstructionSteps(toApiSteps());
        if (!status) return;
      }
      toast.show('Setup guide saved.');
      justSaved.value = true;
    } catch (e) {
      console.error(e);
      toast.clientError();
    } finally {
      saving.value = false;
    }
  }

  async function confirmDeleteSetupGuide(choice: boolean) {
    if (!choice) {
      await deleteSetupGuideModal.value!.hide();
      return;
    }
    try {
      const status = await instruction.deleteInstruction();
      if (status) {
        toast.show('Setup guide deleted successfully.');
        await instructions.getInstructions(instructions.page);
        await deleteSetupGuideModal.value!.hide();
        await backWithFallback('/staff/setup-guides', true);
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }
</script>

<style scoped>
  .setup-guide {
    max-width: 48rem;
    padding-block: clamp(1.5rem, 3vw, 2.5rem) clamp(2.5rem, 6vw, 4.5rem);
    color: var(--look-page-text);
    transition: color var(--theme-switch-time) ease;
  }

  .editor,
  .guide-details,
  .steps-section,
  .field,
  .file-fields {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    min-width: 0;
  }

  fieldset.guide-details,
  fieldset.steps-section {
    border: 0;
    margin: 0;
    padding: 0;
    min-inline-size: 0;
  }

  .section-title {
    font-size: 1.25rem;
    font-weight: 700;
    margin: 0;
  }

  .guide-meta {
    display: grid;
    gap: 0.75rem 1.5rem;
    margin: 0;
  }

  @media (min-width: 40rem) {
    .guide-meta {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  .guide-meta div {
    min-width: 0;
  }

  .guide-meta dt {
    font-weight: 600;
    font-size: 0.85rem;
    margin-bottom: 0.2rem;
  }

  .guide-meta dd {
    margin: 0;
    overflow-wrap: anywhere;
  }

  .field label {
    display: block;
    font-weight: 600;
    margin-bottom: 0.35rem;
  }

  .field input,
  .field textarea,
  .field :deep(.select-wrapper),
  .field :deep(select) {
    width: 100%;
    max-width: 100%;
  }

  .field :deep(.select-wrapper) {
    display: block;
  }

  .field-hint {
    margin: 0 0 0.5rem;
    font-size: 0.95rem;
    opacity: 0.8;
  }

  .file-content {
    font-family: var(--font-mono);
    line-height: 1.45;
  }

  .steps-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .nudge,
  .nudge-copy {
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
    margin-top: 0.15rem;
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
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  .step-toolbar {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .step-title {
    font-size: 1.15rem;
    font-weight: 700;
    line-height: 1.3;
    margin: 0;
  }

  .step-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .step-controls button,
  .steps-header button,
  .add-step-footer,
  .save-actions button,
  .danger-zone button {
    margin: 0;
  }

  .add-step-footer {
    align-self: flex-start;
  }

  .save-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
    margin-top: 2rem;
    padding: 1rem 0;
    background: var(--look-page);
    border-top: 1px solid var(--look-page-text);
    transition:
      background var(--theme-switch-time) ease,
      border-color var(--theme-switch-time) ease;
  }

  .save-status {
    margin: 0;
    font-weight: 600;
  }

  .save-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .danger-zone {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
    margin-top: 2.5rem;
    padding-top: 1.5rem;
    border-top: 0.5px solid var(--look-page-text);
  }

  .danger-zone p {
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
