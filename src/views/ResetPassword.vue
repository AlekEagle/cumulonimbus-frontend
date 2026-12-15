<template>
  <EmphasizedBox center-content>
    <Form @submit="performPasswordReset" :processing="processing">
      <input
        type="text"
        name="username"
        autocomplete="username"
        readonly
        :value.attr="route.query.username"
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
      <button :disabled="processing">Reset Password</button>
    </Form>
  </EmphasizedBox>
</template>

<script lang="ts" setup>
  // Vue Components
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
    processing = ref(false),
    toast = toastStore();

  async function performPasswordReset(data: {
    username: string;
    password: string;
    passwordConfirmation: string;
  }) {
    if (data.password !== data.passwordConfirmation) {
      toast.show("Your passwords don't match!", ToastType.WARNING);
      return;
    }

    processing.value = true;
    try {
      const res = await user.performPasswordReset(
        route.query.token as string,
        data.password,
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
            username: route.query.username as string,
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
    if (!route.query.token || !route.query.username) {
      toast.show(
        'The link you opened seems to be missing some information, try requesting another password reset link.',
        ToastType.WARNING,
      );
      router.replace({ name: 'auth', hash: '#login' });
    }
  });
</script>
