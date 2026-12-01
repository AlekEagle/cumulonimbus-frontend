// Vue Components
import BasicEmphasizedBox from '@/views/test/BasicEmphasizedBox.vue';
import Codeblock from '@/views/test/Codeblock.vue';
import ContentBoxes from '@/views/test/ContentBoxes.vue';
import FormEmphasizedBox from '@/views/test/FormEmphasizedBox.vue';
import FileContentBoxes from '@/views/test/FileContentBoxes.vue';
import FullscreenLoadingMessage from '@/views/test/FullscreenLoadingMessage.vue';
import FullscreenProgressBar from '@/views/test/FullscreenProgressBar.vue';
import List from '@/views/test/List.vue';
import LoadingMessage from '@/views/test/LoadingMessage.vue';
import MarqueeText from '@/views/test/MarqueeText.vue';
import Modals from '@/views/test/Modals.vue';
import Paginator from '@/views/test/Paginator.vue';
import ProgressBar from '@/views/test/ProgressBar.vue';
import SideDrawer from '@/views/test/SideDrawer.vue';
import SkeletonContentBoxes from '@/views/test/SkeletonContentBoxes.vue';
import Switches from '@/views/test/Switches.vue';
import Toasts from '@/views/test/Toasts.vue';

// In-House Modules
// No In-House Modules to import here.

// Store Modules
// No Store Modules to import here.

// External Modules
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

export const testingStore = defineStore('testing-zone', () => {
  const router = useRouter();

  const currentItem = ref('basic-emphasized-box');

  const availableItems: Record<string, any> = {
    'basic-emphasized-box': BasicEmphasizedBox,
    'codeblock': Codeblock,
    'content-boxes': ContentBoxes,
    'form-emphasized-box': FormEmphasizedBox,
    'file-content-boxes': FileContentBoxes,
    'fullscreen-loading-message': FullscreenLoadingMessage,
    'fullscreen-progress-bar': FullscreenProgressBar,
    'list': List,
    'loading-message': LoadingMessage,
    'marquee-text': MarqueeText,
    'modals': Modals,
    'paginator': Paginator,
    'progress-bar': ProgressBar,
    'side-drawer': SideDrawer,
    'skeleton-content-boxes': SkeletonContentBoxes,
    'switches': Switches,
    'toasts': Toasts,
  };

  function hydrateFromRouteHash() {
    const hash = router.currentRoute.value.hash.replace(/^#/, '');
    const matchingKey = Object.keys(availableItems).find((key) => key === hash);
    if (matchingKey) {
      currentItem.value = matchingKey; 
    } else {
      router.replace({ hash: `#${Object.keys(availableItems)[0]}` });
      currentItem.value = Object.keys(availableItems)[0];
    }
  }

  function updateRouteHash(switchTo: string) {
    if (availableItems[switchTo]) {
      currentItem.value = switchTo;
      router.replace({ hash: `#${switchTo}` });
    }
  }

  return {
    currentItem,
    availableItems,
    hydrateFromRouteHash,
    updateRouteHash,
  };
});
