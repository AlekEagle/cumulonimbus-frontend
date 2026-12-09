<template>
  <ConfirmModal ref="confirmModal" @submit="submit" title="Select Your Domain">
    <template v-if="!!domainPicker.domains">
      <template v-if="user.loggedIn">
        <LoadingSpinner v-if="domainPicker.loading" />
        <div
          :class="['domain-container', { disabled }]"
          v-if="domainPicker.domains"
        >
          <div class="subdomain-container" v-if="allowsSubdomains">
            <input
              name="subdomain"
              type="text"
              autocomplete="off"
              autocorrect="off"
              autocapitalize="none"
              spellcheck="false"
              placeholder="Subdomain"
              maxlength="63"
              ref="subdomainInput"
              @input="onSubdomainInput"
              :disabled="disabled"
              v-model="subdomain"
            />
            <p>.</p>
          </div>
          <Select
            name="domain"
            ref="domainSelect"
            @change="onDomainSelect"
            :disabled="disabled"
            v-model="domain"
          >
            <option
              v-for="domain in domainPicker.domains.items"
              :value="domain.id"
              v-text="domain.id"
            />
          </Select>
        </div>
        <div v-else-if="!domainPicker.loading">
          <h1>I wasn't able to get the available domains.</h1>
          <button @click="reloadDomains">Retry</button>
        </div>
      </template>
      <template v-else>
        <h1>You must be logged in to select a domain.</h1>
        <h2>
          Technically you aren't supposed to be able to see this, dumb
          developer.
        </h2>
      </template>
    </template>
    <template v-else>
      <h1>Failed to Load Domains</h1>
      <h2>
        We were unable to retrieve the list of available domains. Please try
        again later.
      </h2>
    </template>
  </ConfirmModal>
  <div class="input-fit-content-shim" ref="inputFitContentShim" />
</template>

<script lang="ts" setup>
  // Vue Components
  import ConfirmModal from '&/ConfirmModal.vue';
  import LoadingSpinner from '&/LoadingSpinner.vue';
  import Select from '&/Select.vue';

  // In-House Modules
  import { wait } from '#/wait.js';

  // Store Modules
  import { domainPickerStore } from '$/domainPicker.js';
  import { toastStore } from '$/toast.js';
  import { userStore } from '$/user.js';

  // External Modules
  import { ref, onMounted, watchEffect } from 'vue';

  const emit = defineEmits<{
    (event: 'submit', data: { domain: string; subdomain?: string }): void;
    (event: 'cancel'): void;
    (event: 'no-session'): void;
  }>();
  const {
    domain: domainProp = new URL(__CDN_BASE_URL__).hostname,
    subdomain: subdomainProp = '',
    disabled,
  } = defineProps<{
    domain?: string;
    subdomain?: string | null;
    disabled?: boolean;
  }>();
  const confirmModal = ref<InstanceType<typeof ConfirmModal>>(),
    domainPicker = domainPickerStore(),
    toast = toastStore(),
    user = userStore(),
    inputFitContentShim = ref<HTMLDivElement>(),
    subdomainInput = ref<HTMLInputElement>(),
    domain = ref<string>(),
    subdomain = ref<string>(),
    allowsSubdomains = ref(false);

  function onSubdomainInput(event: Event) {
    const input = event.target as HTMLInputElement;
    validateSubdomain(event as InputEvent);
    setSubdomainWidth(input.value || input.placeholder);
  }

  function onDomainSelect() {
    setDomainWidth(domain.value!);
    allowsSubdomains.value = domainPicker.domains!.items.find(
      (d) => d.id === domain.value,
    )!.subdomains;
  }

  function validateSubdomain(event: InputEvent) {
    // Validate the subdomain input
    if (event.data === null) return;
    const input = event.target as HTMLInputElement;
    // Check if the subdomain is too long
    if (input.value.length >= 63) {
      event.preventDefault();
      return;
    }
    // Save cursor position
    const cursorPos = input.selectionStart as number;
    // Check if the subdomain contains invalid characters and replace them with a dash
    input.value = input.value.replace(/[^a-z0-9-]/g, '-');
    // Restore cursor position
    setCursorPos(input, cursorPos);
  }

  watchEffect(() => {
    if (allowsSubdomains.value) {
      setTimeout(() => {
        if (!subdomainInput.value) return;
        subdomainInput.value.value = subdomainProp!;
      }, 10);
    }
  });

  async function show() {
    confirmModal.value!.show();
    domain.value = domainProp;
    subdomain.value = subdomainProp!;
    setDomainWidth(domainProp);
    setSubdomainWidth(subdomainProp!);
    allowsSubdomains.value = domainPicker.domains!.items.find(
      (domain) => domain.id === domainProp,
    )!.subdomains;
  }

  function hide() {
    confirmModal.value!.hide();
  }

  function submit(choice: boolean) {
    if (!choice) {
      emit('cancel');
      hide();
    } else {
      const response: {
        domain: string;
        subdomain?: string;
      } = {
        domain: domain.value!,
      };
      if (allowsSubdomains.value) {
        response.subdomain =
          subdomain.value! === null ? undefined : subdomain.value!;
      }
      emit('submit', response);
    }
  }

  async function reloadDomains() {
    try {
      await domainPicker.sync();
    } catch (error) {
      toast.genericError();
    }
    return;
  }

  function getWidth(text: string): string {
    inputFitContentShim.value!.innerText = text;
    return window.getComputedStyle(inputFitContentShim.value!).width;
  }

  function setSubdomainWidth(subdomain: string) {
    const width = getWidth(subdomain);
    document.documentElement.style.setProperty('--subdomain-width', width);
  }

  function setDomainWidth(domain: string) {
    const width = getWidth(domain);
    document.documentElement.style.setProperty('--domain-width', width);
  }

  /* // FIXME: What if Neal deGrasse Tyson had a low taper fade?
  function unsetSubdomainWidth() {
    document.documentElement.style.removeProperty('--subdomain-width');
  }

  // TODO: What if Gordon Freeman had a low taper fade?
  function unsetDomainWidth() {
    document.documentElement.style.removeProperty('--domain-width');
  } */

  function setCursorPos(
    e: HTMLInputElement | HTMLTextAreaElement,
    pos: number,
  ) {
    e.focus();
    e.setSelectionRange(pos, pos);
  }

  defineExpose({
    show,
    hide,
    reloadDomains,
  });

  onMounted(async () => {
    await reloadDomains();
    domain.value = domainProp;
    subdomain.value = subdomainProp!;
    await wait(100);
    allowsSubdomains.value = domainPicker.domains!.items.find(
      (domain) => domain.id === domainProp,
    )!.subdomains;
  });
</script>

<style>
  .domain-container {
    padding: 0;
    width: fit-content;
    border-radius: 1.5rem;
    border: 1px solid var(--look-text-field-border);
    background-color: var(--look-text-field);
    transition:
      background-color var(--theme-switch-time) ease,
      border var(--theme-switch-time) ease,
      opacity var(--theme-switch-time) ease;
    margin: 0 auto;
  }

  .domain-container:focus-within:not(.disabled),
  .domain-container:hover:not(.disabled) {
    background-color: var(--ui-background-hover);
  }

  .domain-container.disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .subdomain-container {
    display: inline-flex;
    flex-direction: row;
    flex-wrap: nowrap;
    justify-content: flex-end;
    align-items: baseline;
    min-width: 10vw;
    margin: 0;
  }

  .subdomain-container p {
    margin: 0;
    font-weight: 600;
    font-family: var(--font-heading);
  }

  .subdomain-container input {
    padding-right: 0;
    margin: 0;
    width: var(--subdomain-width, 9ch);
    min-width: 10vw;
    text-align: right;
    border: none;
    background-color: transparent;
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }

  .subdomain-container input[type='text']:hover:enabled,
  .subdomain-container input[type='text']:focus:enabled {
    border: none;
    background-color: transparent;
  }

  .domain-container:not(:has(.subdomain-container)) select {
    padding-right: 0;
  }

  .domain-container select {
    width: calc(var(--domain-width, 6ch) + 3rem);
    min-width: 10vw;
    margin: 0;
    border: none;
    background-color: transparent;
    border-radius: 0;
  }

  .domain-container .select-wrapper::after {
    top: calc(30% - 0.2rem);
  }

  .domain-container > .subdomain-container + .select-wrapper > select {
    padding: 10px 10px 10px 0;
  }

  .domain-container select:focus,
  .domain-container select:hover {
    border: none;
    background-color: transparent;
  }

  .input-fit-content-shim {
    position: absolute;
    top: 0;
    left: -9999px;
    z-index: -9999;
    overflow: hidden;
    visibility: hidden;
    white-space: nowrap;
    padding-left: 1.25rem;
    height: 0;
    font-family: var(--font-heading);
    font-weight: 600;
    font-size: 18px;
  }
</style>
