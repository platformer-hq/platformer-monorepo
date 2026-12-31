<script setup lang="ts">
import * as v from 'valibot';

import HttpWarning from './_components/HttpWarning.vue';
import { useCreateTestGroup } from './_composables/useCreateTestGroup';
import { useDeleteTestGroup } from './_composables/useDeleteTestGroup';
import { useUpdateTestGroup } from './_composables/useUpdateTestGroup';
import ActionsSection from './_sections/ActionsSection.vue';
import EnabledSection from './_sections/EnabledSection.vue';
import PlatformsSection from './_sections/PlatformsSection.vue';
import TitleSection from './_sections/TitleSection.vue';
import UrlSection from './_sections/UrlSection.vue';
import UsersSection from './_sections/UsersSection.vue';
import { useAppTestGroupPageStore } from './_stores/useAppTestGroupPageStore';

const props = defineProps<{
  appId: number;
}>();

const { query } = useParsedQuery({
  testGroupId: v.nullish(v.pipe(v.string(), v.transform(Number))),
});
const { t } = useI18n({
  messages: {
    en: {
      button: {
        create: 'Create',
        invalidUrl: 'URL is invalid',
        update: 'Update',
      },
    },
    ru: {
      button: {
        create: 'Создать',
        invalidUrl: 'Ссылка невалидна',
        update: 'Обновить',
      },
    },
  },
});
const isPageEntered = useIsCurrentPageEntered();
const userSelectionStore = useUserSelectionPageStore();
const pageStore = useAppTestGroupPageStore();

//#region Form.
function isFormEqualTo(testGroup: QueryEventAppTestGroup) {
  return testGroup.enabled === pageStore.enabled
    && testGroup.title === pageStore.title
    && testGroup.url === pageStore.url
    && testGroup.users.length === pageStore.users.length
    && testGroup.users.every(u1 => pageStore.users.some(u2 => u1.id === u2.id))
    && testGroup.platformIds.length === pageStore.platformIds.length
    && testGroup.platformIds.every(platformId => pageStore.platformIds.includes(platformId));
}
function fillForm(testGroup: QueryEventAppTestGroup) {
  pageStore.setEnabled(testGroup.enabled);
  pageStore.setTitle(testGroup.title);
  pageStore.setUrl(testGroup.url);
  pageStore.setPlatformIds(testGroup.platformIds);
  pageStore.setUsers(testGroup.users);
  pageStore.setFilled(true);
}
//#endregion

//#region Requests.
const { options: appTestGroupPageQueryOptions } = useAppTestGroupPageQueryMeta();
const { data, isLoading: isLoadingPageData } = useQuery(() => appTestGroupPageQueryOptions({
  appId: props.appId,
  testGroupId: query.value.testGroupId || undefined,
}));
const {
  isLoading: isDeletingTestGroup,
  mutate: deleteTestGroup,
} = useDeleteTestGroup(props.appId);
const {
  isLoading: isUpdatingTestGroup,
  mutate: updateTestGroup,
} = useUpdateTestGroup(props.appId, { onUpdated: fillForm });
const { isLoading: isCreatingTestGroup, mutate: createTestGroup } = useCreateTestGroup();
const isSendingMutationRequest = computed(() => (
  isUpdatingTestGroup.value
  || isCreatingTestGroup.value
  || isDeletingTestGroup.value
));
const isSendingAnyRequest = computed(() => (
  isLoadingPageData.value || isSendingMutationRequest.value
));
// const isSendingAnyRequest = computed(() => true);
//#endregion

const userSelectionKey = [
  PageNames.AppTestGroup,
  props.appId,
  query.value.testGroupId || 'new',
].join(':');

const isReadonlyMode = computed(() => (
  !!data.value?.currentUserRole && !isEditorRole(data.value.currentUserRole)
));
// const isReadonlyMode = computed(() => true);
const isUrlValid = computed(() => isValidUrl(pageStore.url));
const isUpdateMode = computed(() => typeof query.value.testGroupId === 'number');
const showBottomBar = computed(() => {
  if (!isPageEntered.value || !data.value || isReadonlyMode.value) {
    return false;
  }
  if (!data.value.testGroup) {
    return true;
  }
  return !isFormEqualTo(data.value.testGroup);
});

const handleButtonClick = () => {
  const shared = {
    enabled: pageStore.enabled,
    platformIds: pageStore.platformIds,
    title: pageStore.title,
    url: pageStore.url,
    userIds: pageStore.users.map(user => user.id),
  };
  if (query.value.testGroupId) {
    updateTestGroup({ ...shared, testGroupId: query.value.testGroupId });
  } else {
    createTestGroup({ ...shared, appId: props.appId });
  }
};
const handleDelete = () => {
  if (query.value.testGroupId) {
    deleteTestGroup({ testGroupId: query.value.testGroupId });
  }
};

// The user may have come back from the user selection page.
const selectedUsers = userSelectionStore.takeResult(userSelectionKey);
if (selectedUsers) {
  pageStore.setUsers(selectedUsers);
}

// Fill the form with the loaded data unless it would overwrite the changes of the user: the ones
// made before leaving to the user selection page or reloading, or before a background refetch.
watch(() => data.value?.testGroup, (testGroup, prev) => {
  if (testGroup && (prev ? isFormEqualTo(prev) : !pageStore.filled)) {
    fillForm(testGroup);
  }
}, { immediate: true });

preloadAppTestGroupsPage({ appId: props.appId });
preloadUserSelectionPage();
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <EnabledSection
          :model-value="pageStore.enabled"
          :disabled="isSendingAnyRequest || isReadonlyMode"
          @update:model-value="pageStore.setEnabled"
        />
        <TitleSection
          :model-value="pageStore.title"
          :shimmer-enabled="isUpdateMode"
          :readonly="isReadonlyMode"
          :refreshing="isLoadingPageData"
          :disabled="isSendingAnyRequest"
          @update:model-value="pageStore.setTitle($event.trim())"
        />
        <UrlSection
          :model-value="pageStore.url"
          :shimmer-enabled="isUpdateMode"
          :readonly="isReadonlyMode"
          :refreshing="isLoadingPageData"
          :disabled="isSendingAnyRequest"
          @update:model-value="pageStore.setUrl($event.trim())"
        />
        <HttpWarning :show="pageStore.url.startsWith('http:')"/>
        <PlatformsSection
          :model-value="pageStore.platformIds"
          :platforms="data?.platforms"
          :readonly="isReadonlyMode"
          :disabled="isSendingAnyRequest"
          @update:model-value="pageStore.setPlatformIds($event)"
        />
        <UsersSection
          :model-value="pageStore.users"
          :max="data?.maxUsersCount ?? undefined"
          :disabled="isSendingAnyRequest"
          :selection-key="userSelectionKey"
          :readonly="isReadonlyMode"
          @update:model-value="pageStore.setUsers($event)"
        />
        <ActionsSection
          v-if="isUpdateMode && !isReadonlyMode"
          :disabled="isSendingAnyRequest"
          @delete="handleDelete"
        />
      </PagePaddings>
    </PageContent>
    <template #bottomBar>
      <PageBottomBarTransition>
        <PageBottomBar v-if="showBottomBar">
          <VButton
            :palette="isUrlValid && !isSendingAnyRequest ? 'filled' : 'disabled'"
            :active="isUrlValid && !isSendingAnyRequest"
            :disabled="!isUrlValid || isSendingAnyRequest"
            full-width
            glass="apple"
            @click="isUrlValid && !isSendingAnyRequest && handleButtonClick()"
          >
            <template #icon>
              <ButtonLoadingIndicator :show="isSendingMutationRequest"/>
            </template>
            <VTypo as="span" variant="body" weight="medium">
              {{ t(isUrlValid
                  ? isUpdateMode
                    ? 'button.update'
                    : 'button.create'
                  : 'button.invalidUrl') }}
            </VTypo>
          </VButton>
        </PageBottomBar>
      </PageBottomBarTransition>
    </template>
  </PageRoot>
</template>
