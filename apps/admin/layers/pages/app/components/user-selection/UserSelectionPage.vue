<script setup lang="ts">
import { refDebounced } from '@vueuse/core';
import { IconMagnify24 } from '@workspace/icons';
import * as fp from 'fp-ts';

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
  query: throwify(() => {
    return fp.function.pipe(
      request(UserSelectionPageDataDocument, {
        canReceiveAppTransferReq: store.canAcceptAppTransfers,
        canReceiveManagementInvite: store.canBeInvitedToManage,
        excludeUserIDs: excludedUserIds.value,
        input: inputDebounced.value,
        page: 0,
      }),
      fp.taskEither.map(r => r.searchUsers),
    );
  }),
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

const indicatorTransition = createReversibleTransition({
  animatedProperties: {
    opacity: [0, 1],
    transform: ['scale(0.8)', 'scale(1.2)', 'scale(1)'],
  },
  animationOptions: {
    duration: 300,
    easing: 'ease-out',
  },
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
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <AutoSection list-bg-color="section-bg">
          <AutoList>
            <AutoListItem>
              <template #left>
                <AutoListItemLeft size="small">
                  <AutoListItemLeftIcon>
                    <AutoListItemLeftIconElement :style="{color: colorReference('subtitle-text')}">
                      <Transition v-bind="indicatorTransition" :css="false" mode="out-in">
                        <AutoLoadingIndicator v-if="isSearching && input" :size="20"/>
                        <IconMagnify24 v-else/>
                      </Transition>
                    </AutoListItemLeftIconElement>
                  </AutoListItemLeftIcon>
                </AutoListItemLeft>
              </template>
              <template #bodyLeftInput>
                <AutoListItemBodyLeftInput>
                  <AutoListItemBodyLeftInputElement
                    v-model.trim="input"
                    :placeholder="t('input.placeholder')"
                    autocorrect="off"
                  />
                </AutoListItemBodyLeftInput>
              </template>
            </AutoListItem>
          </AutoList>
        </AutoSection>

        <AutoSection
          v-if="selectedUsers.length"
          list-bg-color="section-bg"
          class="mt-4"
        >
          <template #header>
            <AutoSectionHeader>
              {{ t('selectedUsers.title') }}
              {{ store.limit ? `(${selectedUsers.length} / ${store.limit})` : '' }}
            </AutoSectionHeader>
          </template>
          <AutoList>
            <UseListItemTransition v-slot="transition">
              <TransitionGroup v-bind="transition" :css="false" appear>
                <AutoListItem v-for="(user, idx) in selectedUsers" :key="user.id">
                  <template #bodyLeftLabel>
                    <AutoListItemBodyLeftLabel>
                      {{ user.name }} <span class="text-(--subtitle-text-color)">#{{ user.id }}</span>
                    </AutoListItemBodyLeftLabel>
                  </template>
                  <template #bodyRight>
                    <AutoListItemBodyRight>
                      <AutoListItemBodyRightClear @click="removeUser(idx)"/>
                    </AutoListItemBodyRight>
                  </template>
                </AutoListItem>
              </TransitionGroup>
            </UseListItemTransition>
          </AutoList>
        </AutoSection>

        <AutoSection
          v-if="displayedFoundUsers?.length || (input && !isSearching)"
          list-bg-color="section-bg"
          class="mt-4"
        >
          <template #header>
            <AutoSectionHeader>
              {{ t('foundUsers.title') }}
            </AutoSectionHeader>
          </template>
          <AutoList>
            <UseListItemTransition v-slot="transition">
              <TransitionGroup v-bind="transition" :css="false" appear>
                <AutoListItem v-if="!displayedFoundUsers?.length" key="not-found">
                  <template #bodyLeftLabel>
                    <AutoListItemBodyLeftLabel>
                      {{ t('foundUsers.empty') }}
                    </AutoListItemBodyLeftLabel>
                  </template>
                </AutoListItem>
                <AutoListItem
                  v-for="user in displayedFoundUsers"
                  v-else
                  :key="user.id"
                  clickable
                  @click="selectUser(user)"
                >
                  <template #bodyLeftLabel>
                    <AutoListItemBodyLeftLabel>
                      {{ user.name }}
                    </AutoListItemBodyLeftLabel>
                  </template>
                  <template #bodyRight>
                    <AutoListItemBodyRight>
                      <AutoListItemBodyRightLabel class="text-(--subtitle-text-color)">
                        #{{ user.id }}
                      </AutoListItemBodyRightLabel>
                    </AutoListItemBodyRight>
                  </template>
                </AutoListItem>
              </TransitionGroup>
            </UseListItemTransition>
          </AutoList>
        </AutoSection>
      </PagePaddings>
    </PageContent>

    <template #footer>
      <BottomBarTransition>
        <BottomBar v-if="isPageEntered && store.alwaysShowConfirm">
          <PageContent>
            <BottomBarInner>
              <AutoButton palette="filled" full-width glass @click="confirm">
                <AutoTypography variant="body" weight="medium">
                  {{ t('done') }}
                </AutoTypography>
              </AutoButton>
            </BottomBarInner>
          </PageContent>
        </BottomBar>
      </BottomBarTransition>
    </template>
  </PageRoot>
</template>
