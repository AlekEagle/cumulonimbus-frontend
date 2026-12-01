// In-House Modules
import Cumulonimbus from 'cumulonimbus-wrapper';
import defaultErrorHandler from '#/defaultErrorHandler.js';

// Other Store Modules
import { toastStore } from '../toast.js';
import { userStore } from '../user.js';

// External Modules
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

export type SlimFile = Pick<Cumulonimbus.Data.File, 'id' | 'name'>;

// Store Definition
export const dashboardStore = defineStore('user-space-dashboard', () => {
  const user = userStore(),
    toast = toastStore(),
    router = useRouter();

  const files = ref<SlimFile[]>([]),
    loading = ref(false),
    errored = ref(false);

  async function getRecentFiles(): Promise<boolean> {
    if (user.client === null) return false;
    errored.value = false;
    loading.value = true;
    try {
      const result = await (user.client as Cumulonimbus).getSelfFiles({
        limit: 10,
        offset: 0,
      });
      files.value = result.result.items;
    } catch (error) {
      errored.value = true;

      switch (await defaultErrorHandler(error, router)) {
        case 'OK':
          // If the error was handled, return false to indicate soft failure.
          return false;
        case 'NOT_HANDLED':
        // No special cases needed to handle here. Throw it to have the calling site deal with it.
        case 'NOT_RESPONSE_ERROR':
        // We don't have a response error to handle, so throw it and let the calling site deal with it.
        default:
          // Some other weird thing happened, throw it to let the calling site deal with it.
          throw error;
      }
    } finally {
      loading.value = false;
    }
    return true;
  }

  return {
    files,
    loading,
    errored,
    getRecentFiles,
  };
});
