<template>
  <EmphasizedBox center-content>
    <h2>Rollback Unauthorized Account Changes</h2>
    <p>
      Rolling back unauthorized changes will revert your account to its previous
      state. You can also choose to lock down your account for added security.
      If you do, all sessions will be revoked and you will need to reset your
      password.
    </p>
    <Form @submit="doAccountRollback">
      <Checkmark :disabled="processing" name="alsoLockdown">
        Also lockdown account
      </Checkmark>
      <br />
      <button :disabled="processing">Rollback Changes</button>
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
    token = ref('');

  async function doAccountRollback(data: { alsoLockdown: boolean }) {
    processing.value = true;
    const success = await user.rollbackAccount(token.value, data.alsoLockdown);
    processing.value = false;
    if (success) {
      toast.show(
        'Your account changes have been rolled back.',
        ToastType.SUCCESS,
      );
      router.replace({ name: 'auth', hash: '#login' });
    }
  }

  onMounted(() => {
    // Pull username and token from hash
    const hash = parseHash();
    if (hash.token) token.value = hash.token;
    if (!token.value) {
      toast.show('Missing token in the URL.', ToastType.WARNING);
      router.replace({ name: 'auth', hash: '#login' });
    }
  });
</script>
