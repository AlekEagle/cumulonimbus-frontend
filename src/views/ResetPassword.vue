<template>
  <EmphasizedBox center-content>
    <Form @submit="performPasswordReset" :processing="processing">
      <input
        type="text"
        name="username"
        autocomplete="username"
        readonly
        :value="username"
      />
      <br />
      <input
        type="password"
        name="password"
        autocomplete="new-password"
        placeholder="New Password"
        required
        autofocus
      />
      <br />
      <input
        type="password"
        name="passwordConfirmation"
        autocomplete="new-password"
        placeholder="Confirm New Password"
        required
      />
      <br />
      <Checkmark name="revokeSessions">Revoke all other sessions</Checkmark>
      <br />
      <button :disabled="processing">Reset Password</button>
    </Form>
  </EmphasizedBox>
</template>

<script lang="ts" setup>
  // Vue Components
  import Checkmark from '&/Checkmark.vue';
  import EmphasizedBox from '&/EmphasizedBox.vue';
  import Form from '&/Form.vue';

  // In-House Modules
  import parseHash from '#/parseHash.js';

  // Store Modules
  import { toastStore, ToastType } from '$/toast.js';
  import { userStore } from '$/user.js';

  // External Modules
  import { ref, onMounted } from 'vue';
  import { useRouter } from 'vue-router';

  const user = userStore(),
    router = useRouter(),
    processing = ref(false),
    toast = toastStore(),
    username = ref(''),
    token = ref('');

  async function performPasswordReset(data: {
    username: string;
    password: string;
    passwordConfirmation: string;
    revokeSessions: boolean;
  }) {
    if (data.password !== data.passwordConfirmation) {
      toast.show("Your passwords don't match!", ToastType.WARNING);
      return;
    }

    processing.value = true;
    try {
      const res = await user.performPasswordReset(
        token.value,
        data.password,
        data.revokeSessions,
      );
      if (res) {
        toast.show(
          'Password reset successfully! Try logging in now.',
          ToastType.SUCCESS,
        );
        await router.replace({
          name: 'auth',
          hash: '#login',
          query: {
            username: username.value,
          },
        });
      }
    } catch (error) {
      console.error(error);
      toast.show('Failed to reset password.', ToastType.ERROR);
    } finally {
      processing.value = false;
    }
  }

  onMounted(() => {
    // Pull username and token from hash
    const hash = parseHash();
    if (hash.username) username.value = hash.username;
    if (hash.token) token.value = hash.token;
    if (!token.value || !username.value) {
      toast.show(
        'The link you opened seems to be missing some information, try requesting another password reset link.',
        ToastType.WARNING,
      );
      router.replace({ name: 'auth', hash: '#login' });
    }
  });
</script>
