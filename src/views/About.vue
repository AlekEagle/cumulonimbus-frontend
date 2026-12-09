<template>
  <div class="content about">
    <section class="about-section about-intro">
      <div class="about-intro-text">
        <h2>What is Cumulonimbus?</h2>
        <p>
          Back before it was called Cumulonimbus, before it really had any
          "official" name, it was a solution to a problem I was having with
          school. I used to use Canvas to upload my homework, but more often
          than not, Canvas would take my files I uploaded, tell me it was
          successful, but then when I went to check my grades, it would say I
          didn't turn in my homework. My solution was to create a website where
          I could upload my homework, and then share the link to the file with
          my teacher. It also gave me an excuse to indulge in my love of web
          development. Primarily developed by me, Alek Evans, Cumulonimbus is a
          file hosting platform that is free to use, and will always be free to
          use.
        </p>
      </div>
      <div class="about-intro-text">
        <h2>Why Cumulonimbus?</h2>
        <p>
          Unlike other file hosting platforms, Cumulonimbus is designed to be
          simple, and easy to use. With PWA (Progressive Web App) support, you
          can use Cumulonimbus on your phone, tablet, or computer, and it will
          always be up to date. Cumulonimbus is also designed to be secure, and
          privacy-focused. Cumulonimbus does not track you, and does not store
          any extraneous data about you, other than your username, email, and
          your files. If you have any doubts about this, you can check out the
          source code yourself, and see that Cumulonimbus is completely open
          source. Cumulonimbus accounts can be deleted at any time, and all of
          your files will be deleted as well. Cumulonimbus is also designed to
          be fast, and efficient.
        </p>
      </div>
    </section>

    <section class="about-section about-help">
      <div class="about-help-item">
        <h2>How can I help?</h2>
        <p>
          Cumulonimbus is a free, open source project, and is always looking for
          help. If you would like to help, you can contribute to the project on
          GitHub, or you can donate to the project. Cumulonimbus is completely
          free to use, and will always be free to use, but if you would like to
          donate to the project, you can do so on my
          <a
            rel="noopener"
            target="_blank"
            href="https://www.patreon.com/alekeagle"
            >Patreon</a
          >,
          <a
            rel="noopener"
            target="_blank"
            href="https://www.paypal.com/paypalme/snavEkelA"
            >PayPal</a
          >, or
          <a
            rel="noopener"
            target="_blank"
            href="https://github.com/sponsors/alekeagle"
            >GitHub Sponsors</a
          >.
        </p>
      </div>
      <div class="about-help-item">
        <h2>Want to know more about me?</h2>
        <p>
          Visit
          <a href="https://alekeagle.com/" rel="noopener" target="_blank"
            >my portfolio</a
          >
          where you can learn more about me and what I've made!
        </p>
      </div>
    </section>

    <section class="about-section">
      <h2>Open Source</h2>
      <p class="about-section-lead">
        Cumulonimbus is split across a handful of repositories. Click any of
        them to check it out on GitHub!
      </p>
      <ListView grow>
        <ListItem
          v-for="project in projects"
          :key="project.name"
          @interact="openProject(project.href)"
        >
          <ListColumn fit-content class="project-name">
            <a
              :href="project.href"
              rel="noopener"
              target="_blank"
              @click.stop
              >{{ project.name }}</a
            >
          </ListColumn>
          <ListColumn class="project-description">
            {{ project.description }}
          </ListColumn>
        </ListItem>
      </ListView>
    </section>

    <section class="about-section about-info">
      <h2>Info</h2>
      <div class="info-box-container">
        <InfoBoxView>
          <InfoBoxLine label="Updated:">
            <template #buttons>
              <button
                type="button"
                aria-label="Reload the About details"
                :disabled="loading || !asOf"
                @click="update"
              >
                reload
              </button>
            </template>
            <template #default>
              <span v-if="loading || !asOf">Loading<AnimatedEllipsis /></span>
              <Code v-else inline allow-wrapping :raw-text="asOfTime" />
            </template>
          </InfoBoxLine>
          <InfoBoxLine label="Frontend Version:">
            <Code inline allow-wrapping :raw-text="`v${$version}`" />
          </InfoBoxLine>
          <InfoBoxLine label="Wrapper Version:">
            <Code inline allow-wrapping :raw-text="cumVersion" />
          </InfoBoxLine>
          <InfoBoxLine label="Backend Version:">
            <Code inline allow-wrapping :raw-text="backendVersion" />
          </InfoBoxLine>
          <InfoBoxLine label="Thumbnailer Version:">
            <Code inline allow-wrapping :raw-text="thumbnailVersion" />
          </InfoBoxLine>
        </InfoBoxView>
      </div>
    </section>

    <div class="about-actions">
      <RouterButton
        to="/ui-sandbox"
        title="Play around with the basic building blocks that make up Cumulonimbus"
        text="UI Component Testing"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  // Vue Components
  import AnimatedEllipsis from '&/AnimatedEllipsis.vue';
  import Code from '&/Code.vue';
  import InfoBoxLine from '&/InfoBoxLine.vue';
  import InfoBoxView from '&/InfoBoxView.vue';
  import ListColumn from '&/ListColumn.vue';
  import ListItem from '&/ListItem.vue';
  import ListView from '&/ListView.vue';
  import RouterButton from '&/RouterButton.vue';

  // In-House Modules
  import Cumulonimbus from 'cumulonimbus-wrapper';
  import { useFuzzyTimeString } from '#/time.js';

  // Store Modules
  import { cumulonimbusOptions } from '$/user.js';

  // External Modules
  import { ref, onMounted } from 'vue';

  const projects = [
    {
      name: 'Frontend',
      href: 'https://github.com/AlekEagle/cumulonimbus-frontend',
      description:
        "The frontend of Cumulonimbus (this webpage you're looking at right now) is written in Vue 3 and TypeScript.",
    },
    {
      name: 'Backend',
      href: 'https://github.com/AlekEagle/cumulonimbus-api',
      description:
        'The backend of Cumulonimbus written in Node.js and TypeScript.',
    },
    {
      name: 'Thumbnailer',
      href: 'https://github.com/AlekEagle/cumulonimbus-thumbnailer',
      description:
        'The thumbnail generation backend for Cumulonimbus written in Node.js and TypeScript.',
    },
    {
      name: 'Wrapper',
      href: 'https://github.com/AlekEagle/cumulonimbus-wrapper',
      description:
        'The Cumulonimbus Wrapper is a wrapper for the Cumulonimbus API written in TypeScript, compatible with Node.js and the browser.',
    },
    {
      name: 'Types',
      href: 'https://github.com/AlekEagle/cumulonimbus-types',
      description:
        'The TypeScript types for data structures and API responses used in Cumulonimbus. Used in both the backend and the wrapper.',
    },
    {
      name: 'Docs',
      href: 'https://github.com/AlekEagle/cumulonimbus-docs',
      description:
        'The Cumulonimbus Documentation is a documentation website for the Cumulonimbus API, written using VuePress.',
    },
  ];

  const backendVersion = ref('Loading...'),
    thumbnailVersion = ref('Loading...'),
    asOf = ref<Date | null | undefined>(),
    loading = ref(true),
    asOfTime = useFuzzyTimeString(asOf, 30e3),
    cumVersion = ref(`v${Cumulonimbus.VERSION}`);

  let fetching = false;

  async function update() {
    if (fetching) return;
    fetching = true;
    loading.value = true;

    try {
      await Promise.all([
        (async () => {
          try {
            backendVersion.value = `v${(await Cumulonimbus.getAPIStatus(cumulonimbusOptions)).version}`;
          } catch (error) {
            backendVersion.value = 'Failed to fetch.';
          }
        })(),
        (async () => {
          try {
            thumbnailVersion.value = `v${(await Cumulonimbus.getThumbnailAPIStatus(cumulonimbusOptions)).version}`;
          } catch (error) {
            thumbnailVersion.value = 'Failed to fetch.';
          }
        })(),
      ]);
    } finally {
      asOf.value = new Date();
      loading.value = false;
      fetching = false;
    }
  }

  function openProject(href: string) {
    window.open(href, '_blank', 'noopener');
  }

  onMounted(update);
</script>

<style scoped>
  .about {
    display: flex;
    flex-direction: column;
    gap: clamp(2rem, 5vw, 3.5rem);
    max-width: 68rem;
    padding-block: clamp(2rem, 5vw, 4rem) clamp(3rem, 7vw, 5rem);
    color: var(--look-page-text);
    text-align: left;
  }

  .about h2 {
    margin: 0 0 0.75rem;
    font-family: var(--font-heading);
    line-height: 1.2;
  }

  .about p {
    line-height: 1.6;
  }

  .about p a {
    text-decoration: underline;
  }

  /* Intro: two story columns that stack on smaller screens */
  .about-intro,
  .about-help {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.5rem clamp(1.5rem, 4vw, 3.5rem);
  }

  /* Help + portfolio, set off with a light band instead of a heavy box */
  .about-help {
    padding: clamp(1.25rem, 3vw, 2rem);
    border-radius: 0.75rem;
    background-color: var(--look-band);
  }

  .about-help h2,
  .about-help p {
    color: var(--look-band-text);
  }

  .about-section-lead {
    margin-bottom: 0.5rem;
    opacity: 0.85;
  }

  /* Project list (ListView / ListItem / ListColumn) */
  .project-name {
    font-family: var(--font-heading);
    font-weight: 700;
    font-size: 1.15rem;
  }

  .project-name a {
    text-decoration: none;
  }

  .project-name a:hover,
  .project-name a:focus-visible {
    text-decoration: underline;
  }

  :deep(.project-description) {
    line-height: 1.5;
  }

  /* Versions (InfoBoxView / InfoBoxLine) */
  .about-info {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }

  /* Same centering as .container-container / .side-drawer-companion-content */
  .info-box-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    max-width: 100%;
  }

  /* Keep the box inside the About column; full width on narrow screens */
  .info-box-container :deep(.info-box) {
    width: 100%;
    min-width: 0;
    max-width: 100%;
    margin-bottom: 0;
    overflow-wrap: anywhere;
  }

  @media (min-width: 48rem) {
    .info-box-container :deep(.info-box) {
      width: min(60vw, 100%);
    }
  }

  /* Let the value side shrink and wrap instead of overflowing the box */
  .info-box-container :deep(.info-box-line) {
    flex-wrap: wrap;
    column-gap: 0.5rem;
    row-gap: 0.25rem;
  }

  .info-box-container :deep(.info-box-line-inner) {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    gap: 0.25rem 0.5rem;
    min-width: 0;
    max-width: 100%;
  }

  .about-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
  }

  @media (max-width: 48rem) {
    .about-intro,
    .about-help {
      grid-template-columns: 1fr;
    }
  }
</style>
