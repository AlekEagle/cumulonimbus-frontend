<template>
  <EmphasizedBox center-content>
    <h2>Lock your account if you don't recognize this activity.</h2>
    <p>
      Locking your account down will sign all devices out and force a password
      reset.
    </p>
    <button @click="doAccountLockdown" :disabled="processing">
      Lockdown Account
    </button>
  </EmphasizedBox>
</template>

<script lang="ts" setup>
  // Vue Components
  import EmphasizedBox from '&/EmphasizedBox.vue';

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

  async function doAccountLockdown() {
    processing.value = true;
    const success = await user.lockdownAccount(token.value);
    processing.value = false;
    if (success) {
      toast.show('Your account has been locked down.', ToastType.SUCCESS);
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
