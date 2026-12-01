// In-House Modules
// No In-House Modules to import here.

// Store Modules
import { toastStore, ToastType } from '$/toast.js';

// External Modules
import { type Plugin, type InjectionKey, inject, ref } from 'vue';
import { type Pinia } from 'pinia';

export interface swRegistrationManagerMethods {
  update(): Promise<boolean>;
}

export interface swRegistrationManagerOptions {
  pinia: Pinia;
}

export const swRegistrationManagerSymbol: InjectionKey<swRegistrationManagerMethods> =
  Symbol('swRegistrationManager');

const SWRegistrationManager: Plugin<[swRegistrationManagerOptions] | []> = {
  install(app, options) {
    if (!('serviceWorker' in navigator)) {
      console.warn('Browser or environment does not support service workers.');
      return;
    }
    // Pull the pinia and router instance from global properties if not provided in options
    const pinia =
      (app.config.globalProperties.$pinia as Pinia | undefined) ||
      options?.pinia;

    if (!pinia)
      throw new Error(
        'SWRegistrationManager requires a pinia instance. Eat die and shit.',
      );

    // Initialize the toast store.
    const toast = toastStore(pinia),
      swUrl = import.meta.env.DEV ? '/dev-sw.js?dev-sw' : '/sw.js',
      swRegistration = ref<ServiceWorkerRegistration | null>(null);

    async function onServiceWorkerUpdateFound(
      this: ServiceWorkerRegistration,
    ): Promise<void> {
      console.debug('Service worker update found.');
      toast.updating();
      const newWorker = this.installing;
      if (newWorker) {
        newWorker.addEventListener('statechange', () => {
          switch (newWorker.state) {
            case 'redundant':
              console.warn(
                'Looks like the new service worker failed to install for some reason.',
              );
              toast.updateFailed();
          }
        });
      }
    }

    async function onServiceWorkerMessage(
      this: ServiceWorkerContainer,
      event: MessageEvent,
    ): Promise<void> {
      const { type, data } = event.data;
      switch (type) {
        case 'update-complete':
          toast.updateComplete();
          break;
        default:
          console.warn('Unknown service worker message received:', event.data);
      }
    }

    async function registerServiceWorker() {
      try {
        console.debug('Registering service worker...');
        swRegistration.value = await navigator.serviceWorker.register(swUrl, {
          scope: '/',
          type: import.meta.env.DEV ? 'module' : 'classic',
        });
        console.debug('Service worker registered:', swRegistration.value);
        swRegistration.value.addEventListener(
          'updatefound',
          onServiceWorkerUpdateFound,
        );
        navigator.serviceWorker.addEventListener(
          'message',
          onServiceWorkerMessage,
        );
      } catch (error) {
        console.error('Failed to register service worker:', error);
        toast.show(
          "The service worker failed to register, things probably won't work as expected.",
          ToastType.ERROR,
        );
      }
    }

    if (document.readyState === 'complete') registerServiceWorker();
    else window.addEventListener('load', registerServiceWorker);

    const swRegistrationManagerMethods: swRegistrationManagerMethods = {
      async update() {
        try {
          await swRegistration.value?.update();
          return true;
        } catch (error) {
          console.error('Failed to update service worker:', error);
          return false;
        }
      },
    };

    app.provide(swRegistrationManagerSymbol, swRegistrationManagerMethods);
    app.config.globalProperties.$swRegistrationManager =
      swRegistrationManagerMethods;
  },
};

export default SWRegistrationManager;

export function useSWRegistrationManager() {
  const swRegistrationManager = inject(swRegistrationManagerSymbol);
  if (!swRegistrationManager) {
    throw new Error('SWRegistrationManager is not installed!');
  }
  return swRegistrationManager;
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $swRegistrationManager: swRegistrationManagerMethods;
  }
}
