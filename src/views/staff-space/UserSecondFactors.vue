<template>
  <div class="side-drawer-container">
    <SideDrawer ref="drawer" hidden-by-default>
      <div class="side-button-container">
        <button
          class="dangerous"
          v-if="selected.length > 0"
          @click="confirmDeleteMultipleModal!.show()"
          title="Deleted selected second factors."
        >
          Delete Selected
        </button>
      </div>
    </SideDrawer>
    <div class="side-drawer-companion-content">
      <Paginator
        v-model="page"
        @page-change="fetchSecondFactors"
        :item-count="secondFactors.data?.count || 0"
        :disabled="secondFactors.loading"
      >
        <template v-if="!secondFactors.loading">
          <template v-if="!secondFactors.errored">
            <ListView
              v-if="secondFactors.data && secondFactors.data.count > 0"
              grow
              padding
            >
              <ListItem
                v-for="factor in secondFactors.data.items"
                :key="factor.id"
                :title="factor.name"
                @interact="onSecondFactorClick(factor)"
              >
                <ListColumn fit-content dont-pass-click>
                  <Checkmark
                    :checked="selected.includes(factor.id)"
                    @change="toggleSelection(factor.id)"
                  />
                </ListColumn>
                <ListColumn class="factor-name">{{ factor.name }}</ListColumn>
                <ListColumn no-wrap class="factor-id">
                  <Code inline :raw-text="factor.id" />
                </ListColumn>
                <ListColumn fit-content dont-pass-click>
                  <span
                    class="list-button-container"
                    @click.stop="selectAndAskDelete(factor.id)"
                    tabindex="0"
                  >
                    <span class="list-button delete dangerous" />
                  </span>
                </ListColumn>
              </ListItem>
            </ListView>
            <div v-else class="no-content-container">
              <h1>
                {{
                  secondFactors.owner ? secondFactors.owner.username : 'A user'
                }}
                has no registered second factors.
              </h1>
            </div>
          </template>
          <div class="no-content-container" v-else>
            <h1>Something went wrong.</h1>
            <button @click="fetchSecondFactors">Retry</button>
          </div>
        </template>
        <SkeletonContentBoxes v-else />
      </Paginator>
    </div>
  </div>

  <ConfirmModal
    ref="manageSecondFactorModal"
    :title="secondFactors.selectedSecondFactor?.name"
    @submit="manageSecondFactor"
    deny-button="Close"
    confirm-button="Remove"
  >
    <template v-if="!!secondFactors.selectedSecondFactor">
      <span class="sb-code-label">
        <p>Type:</p>
        <Code inline :raw-text="secondFactors.selectedSecondFactor.type" />
      </span>
      <span class="sb-code-label">
        <p>Registered:</p>
        <Code
          inline
          :raw-text="
            toDateString(new Date(secondFactors.selectedSecondFactor.createdAt))
          "
        />
      </span>
      <span class="sb-code-label">
        <p>Updated:</p>
        <Code
          inline
          :raw-text="
            toDateString(new Date(secondFactors.selectedSecondFactor.updatedAt))
          "
        />
      </span>
      <span class="sb-code-label">
        <p>Last Used:</p>
        <Code inline>{{ secondFactors.selectedFactorFuzzyLastUsedAt }}</Code>
      </span>
    </template>
    <LoadingMessage spinner v-else />
  </ConfirmModal>

  <FormModal
    ref="confirmDeleteModal"
    title="Are you sure?"
    @submit="deleteSecondFactor"
    @cancel="cancelSelection"
    :disabled="secondFactors.loading"
  >
    <p>
      Are you sure you want to delete the second factor
      <Code inline :raw-text="secondFactors.selectedSecondFactor?.name" />? This
      action cannot be undone.
    </p>
    <input
      hidden
      type="text"
      autocomplete="username"
      :value="user.account?.user.username"
    />
    <input
      type="password"
      autocomplete="current-password"
      placeholder="Password"
      name="password"
      :disabled="secondFactors.loading"
    />
  </FormModal>

  <FormModal
    ref="confirmDeleteMultipleModal"
    title="Are you sure?"
    @submit="deleteSecondFactors"
    @cancel="cancelSelection"
    :disabled="secondFactors.loading"
  >
    <p>
      Are you sure you want to delete the {{ selected.length }} selected second
      factors? This action cannot be undone.
    </p>

    <input
      hidden
      type="text"
      autocomplete="username"
      :value="user.account?.user.username"
    />
    <input
      type="password"
      autocomplete="current-password"
      placeholder="Password"
      name="password"
      :disabled="secondFactors.loading"
    />
  </FormModal>

  <FormModal
    ref="deleteAllSecondFactorsModal"
    title="Are you sure?"
    @submit="deleteAllSecondFactors"
    :disabled="secondFactors.loading"
  >
    <p>
      Are you sure you want to delete all second factors registered to this
      user? This action cannot be undone.
    </p>
    <input
      hidden
      type="text"
      autocomplete="username"
      :value="user.account?.user.username"
    />
    <input
      type="password"
      autocomplete="current-password"
      placeholder="Password"
      name="password"
      :disabled="secondFactors.loading"
    />
  </FormModal>
</template>

<script lang="ts" setup>
  // Vue Components
  import Checkmark from '&/Checkmark.vue';
  import Code from '&/Code.vue';
  import ConfirmModal from '&/ConfirmModal.vue';
  import FormModal from '&/FormModal.vue';
  import ListView from '&/ListView.vue';
  import ListItem from '&/ListItem.vue';
  import ListColumn from '&/ListColumn.vue';
  import Paginator from '&/Paginator.vue';
  import SideDrawer from '&/SideDrawer.vue';
  import LoadingMessage from '&/LoadingMessage.vue';

  // In-House Modules
  import Cumulonimbus from 'cumulonimbus-wrapper';
  import toDateString from '#/toDateString.js';
  import useBackWithFallback from '#/useBackWithFallback.js';
  import defaultErrorHandler from '#/defaultErrorHandler.js';

  // Store Modules
  import { secondFactorsStore } from '$/staff-space/secondFactors.js';
  import { toastStore } from '$/toast.js';
  import { userStore } from '$/user.js';

  // External Modules
  import { ref, onMounted } from 'vue';
  import { useRouter } from 'vue-router';

  const secondFactors = secondFactorsStore(),
    toast = toastStore(),
    router = useRouter(),
    user = userStore(),
    backWithFallback = useBackWithFallback(),
    selecting = ref(false),
    selected = ref<string[]>([]),
    page = ref(0),
    confirmDeleteModal = ref<InstanceType<typeof FormModal>>(),
    confirmDeleteMultipleModal = ref<InstanceType<typeof FormModal>>(),
    manageSecondFactorModal = ref<InstanceType<typeof ConfirmModal>>(),
    deleteAllSecondFactorsModal = ref<InstanceType<typeof FormModal>>();

  async function fetchSecondFactors() {
    window.scrollTo(0, 0);
    try {
      await secondFactors.getSecondFactors(page.value);
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  function toggleSelection(secondFactorId: string) {
    if (selected.value.includes(secondFactorId)) {
      selected.value = selected.value.filter((id) => id !== secondFactorId);
    } else {
      selected.value.push(secondFactorId);
    }
  }

  async function selectAndAskDelete(secondFactorId: string) {
    await secondFactors.getSecondFactor(secondFactorId + '');
    confirmDeleteModal.value?.show();
  }

  async function onSecondFactorClick(
    secondFactor: Pick<Cumulonimbus.Data.SecondFactor, 'id' | 'name'>,
  ) {
    manageSecondFactorModal.value!.show();
    await secondFactors.getSecondFactor(secondFactor.id + '');
  }

  onMounted(initPage);

  async function initPage() {
    try {
      secondFactors.owner = (
        await user.client!.getUser(router.currentRoute.value.query.id as string)
      ).result;
    } catch (e) {
      if (e instanceof Cumulonimbus.ResponseError) {
        const handled = await defaultErrorHandler(e, router);
        if (!handled) {
          switch (e.code) {
            case 'INVALID_USER_ERROR':
              toast.show('This user does not exist.');
              backWithFallback('/staff/users', true);
          }
        }
      } else {
        console.error(e);
        toast.genericError();
      }
    }
    fetchSecondFactors();
  }

  async function deleteSecondFactors({ password }: { password: string }) {
    try {
      const count = await secondFactors.deleteSecondFactors(
        selected.value,
        password,
      );
      if (count >= 0) {
        toast.show(`Deleted ${count} second factor${count !== 1 ? 's' : ''}.`);
        await confirmDeleteMultipleModal.value!.hide();
        cancelSelection();
        await fetchSecondFactors();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  function cancelSelection() {
    secondFactors.selectedSecondFactor = null;
    selecting.value = false;
    selected.value = [];
  }

  async function manageSecondFactor(choice: boolean) {
    await manageSecondFactorModal.value!.hide();
    if (!choice) {
      cancelSelection();
      return;
    } else await confirmDeleteModal.value!.show();
  }

  async function deleteAllSecondFactors({ password }: { password: string }) {
    try {
      const count = await secondFactors.deleteAllSecondFactors(password);
      if (count >= 0) {
        toast.show(`Deleted all ${count} second factors.`);

        await deleteAllSecondFactorsModal.value!.hide();
        secondFactors.selectedSecondFactor = null;
        await fetchSecondFactors();
      }
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }

  async function deleteSecondFactor({ password }: { password: string }) {
    try {
      await secondFactors.deleteSecondFactor(
        secondFactors.selectedSecondFactor!.id + '',
        password,
      );
      await confirmDeleteModal.value!.hide();
      secondFactors.selectedSecondFactor = null;
      await fetchSecondFactors();
    } catch (e) {
      console.error(e);
      toast.clientError();
    }
  }
</script>
