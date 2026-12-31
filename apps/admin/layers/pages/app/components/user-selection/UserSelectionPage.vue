<script setup lang="ts">
import { refDebounced } from '@vueuse/core';
import { IconMagnify24 } from '@workspace/icons';
import { Result } from '@workspace/result';

import { useUserSelectionPageStore, type UserSelectionPageUser } from './composables/useUserSelectionPageStore';

import { UserSelectionPageDataDocument } from './operations';

const { t } = useI18n({
  messages: {
    en: {
      done: 'Done',
      foundUsers: {
        empty: 'No users found',
        error: 'Failed to find users. Try again later',
        limitReached: 'The maximum number of users is selected: {limit}',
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
        error: 'Не удалось найти пользователей. Попробуйте позже',
        limitReached: 'Выбрано максимальное количество пользователей: {limit}',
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
const {
  canAcceptAppTransfers,
  canBeInvitedToManage,
  excludedUserIds = [],
  limit,
  multiple = false,
  onConfirm,
  selectedUsers: initialSelectedUsers = [],
} = store.request || {};

//#region Search.
const input = ref('');
const inputDebounced = refDebounced(input, 1000);

const apiGqlRequest = useMakeApiGqlRequest();
const { data: foundUsers, error, isLoading, isPending } = useQuery({
  enabled: () => inputDebounced.value.length > 0,
  key: () => [{
    canAcceptAppTransfers,
    canBeInvitedToManage,
    document: UserSelectionPageDataDocument,
    excludedUserIds,
    input: inputDebounced.value,
  }],
  // Keeps the previous results until the new ones arrive.
  placeholderData: (prev: UserSelectionPageUser[] | undefined) => prev,
  async query(): Promise<UserSelectionPageUser[]> {
    const data = Result.unwrap(await apiGqlRequest(UserSelectionPageDataDocument, {
      canReceiveAppTransferReq: canAcceptAppTransfers,
      canReceiveManagementInvite: canBeInvitedToManage,
      excludeUserIDs: excludedUserIds,
      input: inputDebounced.value,
      page: 0,
    }));
    return data.searchUsers;
  },
  staleTime: 0,
});
// The query is pending, but not loading while it waits for a retry.
const isSearching = computed(() => (
  !!input.value
  && (input.value !== inputDebounced.value || isLoading.value || isPending.value)
));
//#endregion

//#region Selection.
// The store gets the users only when the selection is confirmed, so going back cancels it.
const selectedUsers = ref([...initialSelectedUsers]);
const isLimitReached = computed(() => (
  limit !== undefined && selectedUsers.value.length >= limit
));

const isSelected = (userId: number) => selectedUsers.value.some(u => u.id === userId);
const isSelectable = (userId: number) => !multiple || !isLimitReached.value || isSelected(userId);

const removeUser = (userId: number) => {
  hapticSelectionChanged();
  selectedUsers.value = selectedUsers.value.filter(u => u.id !== userId);
};
const handleFoundUserClick = (user: UserSelectionPageUser) => {
  if (!multiple) {
    hapticSelectionChanged();
    confirm([user]);
  } else if (isSelected(user.id)) {
    removeUser(user.id);
  } else {
    hapticSelectionChanged();
    selectedUsers.value.push(user);
  }
};
//#endregion

//#region Confirmation.
const navigations = {
  [PageNames.AppManagerInvite]: navigateToAppManagerInvitePage,
  [PageNames.AppTransferCreate]: navigateToAppTransferCreatePage,
};
const preloads = {
  [PageNames.AppManagerInvite]: preloadAppManagerInvitePage,
  [PageNames.AppTransferCreate]: preloadAppTransferCreatePage,
};

function confirm(users: UserSelectionPageUser[]) {
  store.confirm(users);
  if (onConfirm?.kind === 'navigate-to') {
    navigations[onConfirm.page]({ appId: onConfirm.appId }, { replace: true });
  } else {
    router.back();
  }
}

if (onConfirm?.kind === 'navigate-to') {
  preloads[onConfirm.page]({ appId: onConfirm.appId });
}
//#endregion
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
                      <ListItemLeftIconElement class="text-subtitle-text">
                        <ButtonIconTransition>
                          <LoadingIndicator v-if="isSearching" :size="20"/>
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
          v-if="input && (foundUsers?.length || !isSearching)"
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
              <ListItem v-if="!foundUsers?.length" key="not-found">
                <ListItemStatic>
                  <template #bodyLeftLabel>
                    <ListItemBodyLeftLabel>
                      {{ t(error ? 'foundUsers.error' : 'foundUsers.empty') }}
                    </ListItemBodyLeftLabel>
                  </template>
                </ListItemStatic>
              </ListItem>
              <ListItem v-for="user in foundUsers" v-else :key="user.id">
                <ListItemButton
                  :role="multiple ? 'checkbox' : undefined"
                  :aria-checked="multiple ? isSelected(user.id) : undefined"
                  :color="isSelectable(user.id) ? undefined : 'subtitle-text'"
                  :active="isSelectable(user.id)"
                  :disabled="!isSelectable(user.id)"
                  @click="handleFoundUserClick(user)"
                >
                  <template #bodyLeftLabel>
                    <ListItemBodyLeftLabel>
                      {{ user.name }}
                      <span class="text-subtitle-text">#{{ user.id }}</span>
                    </ListItemBodyLeftLabel>
                  </template>
                  <template v-if="multiple && isSelected(user.id)" #bodyRight>
                    <ListItemBodyRight>
                      <ListItemBodyRightCheckmark/>
                    </ListItemBodyRight>
                  </template>
                </ListItemButton>
              </ListItem>
            </ListItemTransitionGroup>
          </VList>
          <template v-if="multiple && isLimitReached" #footer>
            <SectionFooter>
              {{ t('foundUsers.limitReached', { limit }) }}
            </SectionFooter>
          </template>
        </VSection>

        <VSection
          v-else-if="!input && selectedUsers.length"
          list-bg-color="section-bg"
          class="mt-4"
        >
          <template #header>
            <SectionHeader>
              {{ t('selectedUsers.title') }}
              {{ limit === undefined ? '' : `(${selectedUsers.length} / ${limit})` }}
            </SectionHeader>
          </template>
          <VList>
            <ListItemTransitionGroup>
              <ListItem v-for="user in selectedUsers" :key="user.id">
                <ListItemStatic>
                  <template #bodyLeftLabel>
                    <ListItemBodyLeftLabel>
                      {{ user.name }}
                      <span class="text-subtitle-text">#{{ user.id }}</span>
                    </ListItemBodyLeftLabel>
                  </template>
                  <template #bodyRight>
                    <ListItemBodyRight>
                      <ListItemBodyRightClear
                        :label="t('selectedUsers.remove')"
                        @click="removeUser(user.id)"
                      />
                    </ListItemBodyRight>
                  </template>
                </ListItemStatic>
              </ListItem>
            </ListItemTransitionGroup>
          </VList>
        </VSection>
      </PagePaddings>
    </PageContent>

    <template #bottomBar>
      <PageBottomBarTransition>
        <PageBottomBar v-if="isPageEntered && multiple">
          <VButton palette="filled" full-width glass="apple" @click="confirm(selectedUsers)">
            <VTypo as="span" variant="body" weight="medium">
              {{ t('done') }}
              {{ selectedUsers.length ? `(${selectedUsers.length})` : '' }}
            </VTypo>
          </VButton>
        </PageBottomBar>
      </PageBottomBarTransition>
    </template>
  </PageRoot>
</template>
