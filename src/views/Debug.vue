<template>
  <button @click="unregisterServiceWorkerModal?.show()">
    Unregister Service Worker
  </button>
  <button @click="triggerMigrationFlowModal?.show()">
    Retrigger Migration Flow
  </button>
  <ConfirmModal
    ref="unregisterServiceWorkerModal"
    title="Unregister Service Worker?"
    @submit="unregisterServiceWorkerConfirm"
    close-on-submit
  >
    <p>
      Unregistering the service worker can sometimes solve unexpected issues
      with Cumulonimbus and force Cumulonimbus to fetch the latest updates.
    </p>
  </ConfirmModal>
  <ConfirmModal
    ref="triggerMigrationFlowModal"
    title="Retrigger Migration Flow?"
    @submit="triggerMigrationFlowConfirm"
    close-on-submit
  >
    <p>
      This will retrigger the migration flow from alekeagle.me to
      cumulonimbus.link. This WILL overwrite all currently logged in accounts
      and display preferences here!
    </p>
  </ConfirmModal>
</template>

<script setup lang="ts">
  // Vue Components
  import ConfirmModal from '&/ConfirmModal.vue';

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  import { toastStore, ToastType } from '$/toast.js';

  // External Modules
  import { ref } from 'vue';

  const toast = toastStore();

  const unregisterServiceWorkerModal = ref<InstanceType<
      typeof ConfirmModal
    > | null>(null),
    triggerMigrationFlowModal = ref<InstanceType<typeof ConfirmModal> | null>(
      null,
    );

  function unregisterServiceWorkerConfirm(choice: boolean) {
    if (choice) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.unregister();
        }
      });
      toast.show(
        'Service worker unregistered successfully! Refresh the page to apply changes.',
        ToastType.SUCCESS,
        10e3,
      );
    }
  }
  function triggerMigrationFlowConfirm(choice: boolean) {
    if (choice) {
      toast.show(
        'Migration flow retriggered successfully!',
        ToastType.SUCCESS,
        10e3,
      );
    }
  }
</script>
