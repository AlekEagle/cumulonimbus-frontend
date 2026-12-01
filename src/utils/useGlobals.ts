// In-House Modules
// No In-House Modules to import here.

// Store Modules
// No Store Modules to import here.

// External Modules
import { getCurrentInstance } from 'vue';

export default function useGlobals() {
  const instance = getCurrentInstance();

  if (!instance)
    throw new Error(
      'useGlobals must be called inside a component using the Composition API (setup function).',
    );

  return instance.appContext.config.globalProperties;
}
