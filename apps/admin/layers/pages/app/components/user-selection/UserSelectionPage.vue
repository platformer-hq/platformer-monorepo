<script setup lang="ts">
import { refDebounced } from '@vueuse/core';
import { IconMagnify24 } from '@workspace/icons';
import { Result } from '@workspace/result';

import { useUserSelectionPageStore, type UserSelectionPageStoreSelectedUser } from './composables/useUserSelectionPageStore';

import { UserSelectionPageDataDocument } from './operations';

const { t } = useI18n({
  messages: {
    en: {
      done: 'Done',
      foundUsers: {
        empty: 'No users found',
        title: 'Users found',
      },
      input: {
        placeholder: 'Start typing to search users',
      },
      selectedUsers: {
        remove: 'Remove user',
        title: 'Selected users',
      },
    },
    ru: {
      done: 'Готово',
      foundUsers: {
        empty: 'Пользователи не найдены',
        title: 'Найденные пользователи',
      },
      input: {
        placeholder: 'Начните ввод для поиска',
      },
      selectedUsers: {
        remove: 'Убрать пользователя',
        title: 'Выбранные пользователи',
      },
    },
  },
});

const store = useUserSelectionPageStore();
const router = useRouter();
const isPageEntered = useIsCurrentPageEntered();

const selectedUsers = ref<UserSelectionPageStoreSelectedUser[]>(store.selectedUsers || []);
const input = ref('');
const inputDebounced = refDebounced(input, 1000);

const excludedUserIds = computed(() => [
  ...store.excludedUserIds || [],
  ...selectedUsers.value.map(u => u.id),
]);

const request = useMakeApiGqlRequest();
const { data: foundUsers, isPending: isSearchingUsers } = useQuery({
  enabled: () => inputDebounced.value.length > 0,
  key: () => [{
    canAcceptAppTransfers: store.canAcceptAppTransfers,
    canBeInvitedToManage: store.canBeInvitedToManage,
    document: UserSelectionPageDataDocument,
    excludedUserIds: excludedUserIds.value,
    input: inputDebounced.value,
  }],
  async query() {
    const data = Result.unwrap(await request(UserSelectionPageDataDocument, {
      canReceiveAppTransferReq: store.canAcceptAppTransfers,
      canReceiveManagementInvite: store.canBeInvitedToManage,
      excludeUserIDs: excludedUserIds.value,
      input: inputDebounced.value,
      page: 0,
    }));
    return data.searchUsers;
  },
  staleTime: 0,
});
const lastFoundUsers = ref(foundUsers.value || []);
const displayedFoundUsers = computed(() => {
  return lastFoundUsers
    .value
    .filter(u => selectedUsers.value.every(u2 => u.id !== u2.id));
});
const isSearching = computed(() => (
  input.value !== inputDebounced.value || isSearchingUsers.value
));

watch(foundUsers, users => {
  if (users) {
    lastFoundUsers.value = users;
  }
});

const selectUser = (user: { id: number; name: string }) => {
  hapticSelectionChanged();
  if (store.autoConfirmOnLimit && store.limit === selectedUsers.value.length + 1) {
    store.setSelectedUsers([...selectedUsers.value, user]);
    confirm();
  } else {
    selectedUsers.value.push(user);
  }
};
const removeUser = (idx: number) => {
  hapticSelectionChanged();
  selectedUsers.value.splice(idx, 1);
};
const confirmNavigations = {
  [PageNames.AppManagerInvite]: navigateToAppManagerInvitePage,
  [PageNames.AppTransferCreate]: navigateToAppTransferCreatePage,
};
const confirmPreloads = {
  [PageNames.AppManagerInvite]: preloadAppManagerInvitePage,
  [PageNames.AppTransferCreate]: preloadAppTransferCreatePage,
};
const confirm = () => {
  const action = store.onConfirmAction;
  if (!action) {
    router.back();
    return;
  }
  if (action.kind === 'navigate-to') {
    confirmNavigations[action.page]({ appId: action.appId }, { replace: action.replace });
    return;
  }
};

if (store.onConfirmAction) {
  const { appId, page } = store.onConfirmAction;
  confirmPreloads[page]({ appId });
}
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <VSection list-bg-color="section-bg">
          <VList>
            <ListItem>
              <ListItemStatic>
                <template #left>
                  <ListItemLeft size="small">
                    <ListItemLeftIcon>
                      <ListItemLeftIconElement class="text-(--subtitle-text-color)">
                        <ButtonIconTransition>
                          <LoadingIndicator v-if="isSearching && input" :size="20"/>
                          <IconMagnify24 v-else/>
                        </ButtonIconTransition>
                      </ListItemLeftIconElement>
                    </ListItemLeftIcon>
                  </ListItemLeft>
                </template>
                <template #bodyLeftInput>
                  <ListItemBodyLeftInput>
                    <ListItemBodyLeftInputElement
                      v-model.trim="input"
                      :placeholder="t('input.placeholder')"
                      autocorrect="off"
                    />
                  </ListItemBodyLeftInput>
                </template>
              </ListItemStatic>
            </ListItem>
          </VList>
        </VSection>

        <VSection
          v-if="selectedUsers.length"
          list-bg-color="section-bg"
          class="mt-4"
        >
          <template #header>
            <SectionHeader>
              {{ t('selectedUsers.title') }}
              {{ store.limit ? `(${selectedUsers.length} / ${store.limit})` : '' }}
            </SectionHeader>
          </template>
          <VList>
            <ListItemTransitionGroup appear>
              <ListItem v-for="(user, idx) in selectedUsers" :key="user.id">
                <ListItemStatic>
                  <template #bodyLeftLabel>
                    <ListItemBodyLeftLabel>
                      {{ user.name }}
                      <span class="text-(--subtitle-text-color)">#{{ user.id }}</span>
                    </ListItemBodyLeftLabel>
                  </template>
                  <template #bodyRight>
                    <ListItemBodyRight>
                      <ListItemBodyRightClear :label="t('selectedUsers.remove')" @click="removeUser(idx)"/>
                    </ListItemBodyRight>
                  </template>
                </ListItemStatic>
              </ListItem>
            </ListItemTransitionGroup>
          </VList>
        </VSection>

        <VSection
          v-if="displayedFoundUsers?.length || (input && !isSearching)"
          list-bg-color="section-bg"
          class="mt-4"
        >
          <template #header>
            <SectionHeader>
              {{ t('foundUsers.title') }}
            </SectionHeader>
          </template>
          <VList>
            <ListItemTransitionGroup appear>
              <ListItem v-if="!displayedFoundUsers?.length" key="not-found">
                <ListItemStatic>
                  <template #bodyLeftLabel>
                    <ListItemBodyLeftLabel>
                      {{ t('foundUsers.empty') }}
                    </ListItemBodyLeftLabel>
                  </template>
                </ListItemStatic>
              </ListItem>
              <ListItem v-for="user in displayedFoundUsers" v-else :key="user.id">
                <ListItemButton @click="selectUser(user)">
                  <template #bodyLeftLabel>
                    <ListItemBodyLeftLabel>
                      {{ user.name }}
                    </ListItemBodyLeftLabel>
                  </template>
                  <template #bodyRight>
                    <ListItemBodyRight>
                      <ListItemBodyRightLabel class="text-(--subtitle-text-color)">
                        #{{ user.id }}
                      </ListItemBodyRightLabel>
                    </ListItemBodyRight>
                  </template>
                </ListItemButton>
              </ListItem>
            </ListItemTransitionGroup>
          </VList>
        </VSection>
      </PagePaddings>
    </PageContent>

    <template #bottomBar>
      <PageBottomBarTransition>
        <PageBottomBar v-if="isPageEntered && store.alwaysShowConfirm">
          <VButton palette="filled" full-width glass="apple" @click="confirm">
            <VTypo as="span" variant="body" weight="medium">
              {{ t('done') }}
            </VTypo>
          </VButton>
        </PageBottomBar>
      </PageBottomBarTransition>
    </template>
  </PageRoot>
</template>
