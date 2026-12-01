<template>
  <a
    :href="displayLink"
    @click.prevent="navigate"
    :title="props.title"
    tabindex="-1"
    class="link-button"
  >
    <button :title="props.title" :disabled="props.disabled" tabindex="0">
      <span v-text="props.text" />
    </button>
  </a>
</template>

<script lang="ts" setup>
  // Vue Components
  // No Vue Components to import here.

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  // No Store Modules to import here.

  // External Modules
  import { computed } from 'vue';
  import { useRouter } from 'vue-router';

  function isExternal(url: string) {
    return url.indexOf(':') > -1 || url.indexOf('//') > -1;
  }

  const props = defineProps({
      title: {
        type: String,
        default: 'Go to Place',
      },
      to: {
        type: null,
        required: true,
      },
      text: {
        type: String,
        default: 'Place',
      },
      disabled: {
        type: Boolean,
        default: false,
      },
    }),
    router = useRouter(),
    displayLink = computed(() =>
      props.disabled ? 'about:blank' : router.resolve(props.to).href,
    );

  async function navigate() {
    if (props.disabled) return;
    if (!isExternal(props.to)) await router.push(props.to);
    else window.open(props.to, '_blank');
  }
</script>
