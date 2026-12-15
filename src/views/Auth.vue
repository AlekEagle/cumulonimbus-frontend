<template>
  <EmphasizedBox center-content>
    <button
      @click="toggleState"
      class="state-toggle"
      v-text="
        action === 'login'
          ? 'Don\'t have an account?'
          : action === 'register'
            ? 'Already have an account?'
            : 'How'
      "
      :disabled="processing"
    />
    <template v-if="action === 'login'">
      <Form @submit="login">
        <input
          type="text"
          placeholder="Username"
          autocomplete="username"
          :disabled="processing"
          name="username"
          :value.attr="route.query.username"
          :autofocus="!route.query.username"
        />
        <br />
        <input
          type="password"
          placeholder="Password"
          autocomplete="current-password"
          :disabled="processing"
          name="password"
          :autofocus="!!route.query.username"
        />
        <br />
        <Checkmark :disabled="processing" name="remember">
          Remember me
        </Checkmark>
        <br />
        <button
          :disabled="processing"
          v-text="processing ? 'Logging in...' : 'Login'"
        />
        <br />
        <button
          type="button"
          :disabled="processing"
          @click.prevent.stop="showPasswordResetModal()"
        >
          Forgot Password?
        </button>
      </Form>
    </template>
    <template v-else-if="action === 'register'">
      <Form @submit="register">
        <input
          type="text"
          placeholder="Username"
          autocomplete="username"
          :disabled="processing"
          name="username"
          :value.attr="route.query.username"
          :autofocus="!route.query.username"
        />
        <br />
        <input
          type="email"
          placeholder="Email"
          autocomplete="email"
          :disabled="processing"
          name="email"
          :autofocus="!!route.query.username"
        />
        <br />
        <input
          type="password"
          placeholder="Password"
          autocomplete="new-password"
          :disabled="processing"
          name="password"
        />
        <br />
        <input
          type="password"
          placeholder="Confirm Password"
          autocomplete="new-password"
          :disabled="processing"
          name="confirmPassword"
        />
        <br />
        <Checkmark :disabled="processing" name="remember"
          >Remember me</Checkmark
        >
        <br />
        <button
          :disabled="processing"
          v-text="processing ? 'Registering...' : 'Register'"
        />
      </Form>
      <p>
        By creating an account, you agree to the
        <a target="_blank" ref="noopener" href="/tos">Terms of Service</a> and
        <a target="_blank" rel="noopener" href="/privacy">Privacy Policy</a>.
      </p>
    </template>
    <template v-else>
      <h1>How</h1>
    </template>
  </EmphasizedBox>
  <FormModal
    ref="resetPasswordModal"
    @submit="requestPasswordReset"
    title="Forgot Password?"
    confirm-button="Reset Please!"
    :disabled="processing"
  >
    <p>
      Enter your username to request a password reset. You will receive an email
      with further instructions.
    </p>
    <input
      type="text"
      placeholder="Username"
      autocomplete="username"
      :disabled="processing"
      name="username"
      required
      :value="route.query.username"
      ref="pwResetUsername"
    />
  </FormModal>
</template>

<script lang="ts" setup>
  // Vue Components
  import Checkmark from '&/Checkmark.vue';
  import FormModal from '&/FormModal.vue';
  import EmphasizedBox from '&/EmphasizedBox.vue';
  import Form from '&/Form.vue';

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  import { toastStore, ToastType } from '$/toast.js';
  import { userStore } from '$/user.js';

  // External Modules
  import { ref, onMounted } from 'vue';
  import { useRouter, useRoute } from 'vue-router';

  const user = userStore(),
    router = useRouter(),
    route = useRoute(),
    action = ref<'login' | 'register'>('login'),
    processing = ref(false),
    toast = toastStore(),
    resetPasswordModal = ref<InstanceType<typeof FormModal>>(),
    pwResetUsername = ref<HTMLInputElement>();

  async function toggleState() {
    switch (action.value) {
      case 'login':
        action.value = 'register';
        await router.replace({
          ...route,
          hash: '#register',
        });
        break;
      case 'register':
        action.value = 'login';
        await router.replace({
          ...route,
          hash: '#login',
        });
        break;
      default:
        action.value = 'login';
        await router.replace({
          ...route,
          hash: '#login',
        });
        break;
    }

    if (route.query.username) {
      document
        .querySelector<HTMLInputElement>(
          `input[name="${action.value === 'login' ? 'password' : 'email'}"]`,
        )!
        .focus();
    } else {
      document
        .querySelector<HTMLInputElement>('input[name="username"]')!
        .focus();
    }
  }

  async function redirect() {
    let redirectLoc = route.query.redirect
      ? (route.query.redirect as string)
      : '/dashboard';
    await router.replace(redirectLoc);
  }

  async function mounted() {
    if (route.hash === '#register') {
      action.value = 'register';
    } else if (route.hash === '#login') {
      action.value = 'login';
    } else if (route.hash === '#reset-password') {
      action.value = 'login';
      resetPasswordModal.value?.show();
      router.replace({
        ...route,
        hash: '#login',
      });
    } else {
      action.value = 'login';
      router.replace({
        ...route,
        hash: '#login',
      });
    }
  }

  async function login(data: {
    username: string;
    password: string;
    remember: boolean;
  }) {
    processing.value = true;
    try {
      const res = await user.login(data.username, data.password, data.remember);
      if (res) await redirect();
    } finally {
      processing.value = false;
    }
  }

  async function register(data: {
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
    remember: boolean;
  }) {
    if (data.password !== data.confirmPassword) {
      toast.show('Passwords do not match');
      return;
    }
    processing.value = true;
    try {
      const res = await user.register(
        data.username,
        data.email,
        data.password,
        data.remember,
      );
      if (res) await redirect();
    } finally {
      processing.value = false;
    }
  }

  async function showPasswordResetModal() {
    (document.activeElement as HTMLElement)?.blur();
    await resetPasswordModal.value?.show();
    if (!route.query.username) pwResetUsername.value?.focus();
  }

  async function requestPasswordReset({ username }: { username: string }) {
    processing.value = true;
    try {
      const res = await user.requestPasswordReset(username);
      if (res) {
        toast.show('Password reset requested successfully!', ToastType.SUCCESS);
        resetPasswordModal.value?.hide();
      }
    } catch (error) {
      console.error(error);
      toast.show('Failed to request password reset.', ToastType.ERROR);
    } finally {
      processing.value = false;
    }
  }

  onMounted(mounted);
</script>

<style>
  .state-toggle {
    margin: 1em 0 1.75em;
  }
</style>
