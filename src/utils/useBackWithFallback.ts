// In-House Modules
import useGlobals from './useGlobals';

// Store Modules
// No Store Modules to import here.

// External Modules
import type { RouteLocationRaw } from 'vue-router';

export default function useBackWithFallback() {
  const router = useGlobals().$router;

  if (!router)
    throw new Error(
      'Router instance is not available in the global properties.',
    );

  return async function (
    fallback: RouteLocationRaw,
    fallbackWithoutRouter: boolean = false,
  ) {
    let current = router.currentRoute.value;
    let fallbackResolved = router.resolve(fallback);
    if (window.history.state.back != null) {
      router.back();
    } else {
      if (!fallbackWithoutRouter) {
        await router.replace(fallback);
        await router.push(current);
        router.back();
      } else {
        window.history.replaceState(
          {
            back: null,
            current: fallbackResolved.fullPath,
            forward: null,
            position: 0,
            replaced: true,
            scroll: { top: 0, left: 0 },
          },
          '',
          fallbackResolved.fullPath,
        );
        window.history.pushState(
          {
            back: fallbackResolved.fullPath,
            current: current.fullPath,
            forward: null,
            position: 1,
            replaced: false,
            scroll: null,
          },
          '',
          current.fullPath,
        );
        router.back();
      }
    }
  };
}
