<template>
  <div class="dashboard content">
    <!-- <h1>Dashboard</h1>
    <h2>
      Welcome back{{ user.account ? `, ${user.account.user.username}` : '' }}.
    </h2> -->

    <nav class="dashboard-links" aria-label="Dashboard">
      <RouterButton
        to="/dashboard/account"
        text="Account"
        title="Go check out your account settings!"
      />
      <RouterButton
        to="/dashboard/files"
        text="Files"
        title="Take a look at your uploaded files!"
      />
      <RouterButton
        to="/dashboard/setup-guides"
        text="Setup Guides"
        title="Get your upload client set up!"
      />
      <RouterButton
        to="/dashboard/upload"
        text="Upload"
        title="Upload a new file!"
        :disabled="!user.account?.user.verifiedAt"
      />
    </nav>

    <section class="recent-files" aria-labelledby="recent-files-title">
      <div class="recent-files-header">
        <h2 id="recent-files-title">Recent uploads</h2>
        <RouterLink class="view-all" to="/dashboard/files">
          View all files
        </RouterLink>
      </div>

      <LoadingMessage v-if="dashboard.loading" spinner />

      <div v-else-if="dashboard.errored" class="nudge">
        <h2>Something went wrong.</h2>
        <button type="button" @click="dashboard.getRecentFiles">Retry</button>
      </div>

      <div v-else-if="dashboard.files.length === 0" class="nudge">
        <h2>You haven't uploaded anything yet.</h2>
        <p>Upload a file and it will show up here.</p>
        <RouterLink v-if="user.account?.user.verifiedAt" to="/dashboard/upload">
          <button type="button">Upload a file</button>
        </RouterLink>
        <p v-else>Verify your email to start uploading.</p>
      </div>

      <ListView v-else>
        <ListItem
          v-for="file in dashboard.files"
          :key="file.id"
          @interact="openFile(file)"
        >
          <ListColumn no-wrap class="file-name" :title="file.name ?? file.id">
            {{ file.name ?? file.id }}
          </ListColumn>
          <ListColumn no-wrap class="file-id">
            <Code inline :raw-text="file.id" />
          </ListColumn>
          <ListColumn fit-content dont-pass-click>
            <span class="list-button-container">
              <span
                class="list-button open-in-new-tab"
                title="Open in a new tab"
                role="link"
                @click="openInNewTab(file)"
                @keydown.enter="openInNewTab(file)"
                tabindex="0"
              />
            </span>
          </ListColumn>
        </ListItem>
      </ListView>
    </section>
  </div>
</template>

<script lang="ts" setup>
  // Vue Components
  import Code from '&/Code.vue';
  import ListColumn from '&/ListColumn.vue';
  import ListItem from '&/ListItem.vue';
  import ListView from '&/ListView.vue';
  import LoadingMessage from '&/LoadingMessage.vue';
  import RouterButton from '&/RouterButton.vue';

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  import { userStore } from '$/user.js';
  import { dashboardStore, SlimFile } from '$/user-space/dashboard.js';

  // External Modules
  import { onMounted } from 'vue';
  import { useRouter } from 'vue-router';

  const user = userStore(),
    router = useRouter(),
    dashboard = dashboardStore();

  function openFile(file: SlimFile) {
    router.push({
      name: 'user-space-file',
      query: {
        id: file.id,
      },
    });
  }

  function openInNewTab(file: SlimFile) {
    window.open(`${__CDN_BASE_URL__}/${file.id}`, '_blank');
  }

  onMounted(dashboard.getRecentFiles);
</script>

<style scoped>
  .dashboard {
    padding-block: clamp(2rem, 5vw, 4rem) clamp(3.5rem, 8vw, 6.5rem);
    color: var(--look-page-text);
    transition: color var(--theme-switch-time) ease;
  }

  h1 {
    font-weight: 800;
    line-height: 1.15;
  }

  h2 {
    font-weight: 600;
  }

  .dashboard-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 0.75rem;
    margin: 1.5rem 0 2.5rem;
  }

  .recent-files-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
    margin-bottom: 1rem;
  }

  .recent-files-header h2 {
    font-size: 1.25rem;
  }

  .view-all {
    font-weight: 600;
    text-underline-offset: 3px;
  }

  .nudge {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.35rem;
    padding: 0.5rem 0 1rem;
  }

  :deep(.list-item) {
    cursor: pointer;
    overflow: hidden;
    transition: background var(--theme-switch-time) ease;
  }

  :deep(.list-item:hover),
  :deep(.list-item:focus-visible) {
    background: var(--look-page-card);
  }

  :deep(.file-name) {
    min-width: 0;
  }

  span.list-button-container {
    display: inline-flex;
    transition: filter var(--theme-switch-time) ease;
  }

  span.list-button-container:hover,
  span.list-button-container:focus-within {
    filter: drop-shadow(0 0 5px var(--look-page-text));
  }

  span.list-button {
    display: inline-block;
    width: 24px;
    height: 24px;
    background-color: var(--look-page-text);
    transition: background-color var(--theme-switch-time) ease;
    cursor: pointer;
  }

  span.list-button.open-in-new-tab {
    mask: url('!/images/newtab.svg') center / contain no-repeat;
  }

  @media (max-width: 32rem) {
    :deep(.file-id) {
      display: none;
    }
  }
</style>
