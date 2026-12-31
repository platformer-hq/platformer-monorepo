<script setup lang="ts">
import { popup } from '@tma.js/sdk-vue';
import * as v from 'valibot';

import { RemoveManagerDocument, UpdateManagerDocument } from './operations';

const props = defineProps<{
  appId: number;
}>();

const { query } = useParsedQuery({
  role: v.enum(LocalAppManagementInviteRole),
  user: {
    schema: v.pipe(
      v.string(),
      v.parseJson(),
      v.looseObject({
        id: v.number(),
        name: v.string(),
      }),
    ),
    serialize: JSON.stringify,
  },
});

const { t } = useI18n({
  messages: {
    en: {
      button: {
        update: 'Save',
      },
      errorToast: {
        remove: 'Failed to remove the manager. Try again later',
        update: 'Failed to save the changes. Try again later',
      },
      remove: 'Remove manager',
      removeConfirmPopup: {
        button: {
          cancel: 'Cancel',
          confirm: 'Remove',
        },
        message: 'Are you sure you want to remove the manager? This action is irreversible.',
        title: 'Confirm manager removal',
      },
      role: {
        admin: {
          subtitle: 'Complete access over the application',
          title: 'Admin',
        },
        member: {
          subtitle: 'Read-only access',
          title: 'Member',
        },
        title: 'Role',
      },
      selectedUser: {
        title: 'Selected user',
      },
    },
    ru: {
      button: {
        update: 'Сохранить',
      },
      errorToast: {
        remove: 'Не удалось удалить менеджера. Попробуйте позже',
        update: 'Не удалось сохранить изменения. Попробуйте позже',
      },
      remove: 'Удалить менеджера',
      removeConfirmPopup: {
        button: {
          cancel: 'Отмена',
          confirm: 'Удалить',
        },
        message: 'Вы уверены, что хотите удалить менеджера? Это действие необратимо.',
        title: 'Подтвердите удаление менеджера',
      },
      role: {
        admin: {
          subtitle: 'Полный контроль над приложением',
          title: 'Администратор',
        },
        member: {
          subtitle: 'Доступ только на чтение',
          title: 'Участник',
        },
        title: 'Роль',
      },
      selectedUser: {
        title: 'Выбранный пользователь',
      },
    },
  },
});
const toastsStore = useToastsStore();
const isPageEntered = useIsCurrentPageEntered();
const router = useRouter();
const emitQueryEvent = useEmitQueryEvent();

//#region Requests.
const { isLoading: isDeletingManager, mutate: removeManager } = useResultMutation({
  key: [RemoveManagerDocument],
  mutation(options: { appId: number; userId: number }, { apiGqlRequest }) {
    return apiGqlRequest(RemoveManagerDocument, { appId: options.appId, userId: options.userId });
  },
  onError() {
    hapticNotificationOccurred('error');
    toastsStore.show({ text: t('errorToast.remove'), type: 'error' });
  },
  onSuccess(_, { appId, userId }) {
    hapticNotificationOccurred('success');
    emitQueryEvent('appManagerRemoved', { appId, userId });
    router.back();
  },
});
const { isLoading: isUpdatingManager, mutate: updateManager } = useResultMutation({
  key: [UpdateManagerDocument],
  mutation(options: {
    appId: number;
    role: LocalAppManagementInviteRole;
    userId: number;
  }, { apiGqlRequest }) {
    return apiGqlRequest(UpdateManagerDocument, {
      appId: options.appId,
      role: localAppManagementInviteRoleToApi(options.role),
      userId: options.userId,
    });
  },
  onError() {
    hapticNotificationOccurred('error');
    toastsStore.show({ text: t('errorToast.update'), type: 'error' });
  },
  onSuccess(_, { appId, role: varsRole, userId }) {
    hapticNotificationOccurred('success');
    emitQueryEvent('appManagerRoleUpdated', {
      appId,
      role: {
        [LocalAppManagementInviteRole.Admin]: LocalAppRole.Admin,
        [LocalAppManagementInviteRole.Member]: LocalAppRole.Member,
      }[varsRole],
      userId,
    });
    router.back();
  },
});
//#endregion

const isSendingRequest = computed(() => isDeletingManager.value || isUpdatingManager.value);
const roles = computed(() => [{
  subtitle: t('role.admin.subtitle'),
  title: t('role.admin.title'),
  value: LocalAppManagementInviteRole.Admin,
}, {
  subtitle: t('role.member.subtitle'),
  title: t('role.member.title'),
  value: LocalAppManagementInviteRole.Member,
}]);
const role = ref(query.value.role);

const handleRemoveManager = async () => {
  const response = await popup.show({
    buttons: [
      { id: 'no', text: t('removeConfirmPopup.button.cancel'), type: 'default' },
      { id: 'yes', text: t('removeConfirmPopup.button.confirm'), type: 'destructive' },
    ],
    message: t('removeConfirmPopup.message'),
    title: t('removeConfirmPopup.title'),
  });
  if (response === 'yes') {
    removeManager({
      appId: props.appId,
      userId: query.value.user.id,
    });
  }
};

watch(role, hapticSelectionChanged);

preloadAppManagersPage({ appId: props.appId });
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <VSection list-bg-color="section-bg">
          <template #header>
            <SectionHeader>
              {{ t('selectedUser.title') }}
            </SectionHeader>
          </template>
          <VList>
            <ListItem>
              <ListItemStatic>
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    {{ query.user.name }}
                  </ListItemBodyLeftLabel>
                </template>
                <template #bodyRight>
                  <ListItemBodyRight>
                    <ListItemBodyRightLabel>
                      #{{ query.user.id }}
                    </ListItemBodyRightLabel>
                  </ListItemBodyRight>
                </template>
              </ListItemStatic>
            </ListItem>
          </VList>
        </VSection>

        <VSection list-bg-color="section-bg" class="mt-4">
          <template #header>
            <SectionHeader>
              {{ t('role.title') }}
            </SectionHeader>
          </template>
          <VList>
            <ListItem v-for="item in roles" :key="item.value">
              <ListItemButton
                large
                :color="isSendingRequest ? 'subtitle-text' : undefined"
                role="radio"
                :aria-checked="role === item.value"
                :active="!isSendingRequest"
                :disabled="isSendingRequest"
                @click="role = item.value"
              >
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    {{ item.title }}
                  </ListItemBodyLeftLabel>
                </template>
                <template #bodyLeftSubtitle>
                  <ListItemBodyLeftSubtitle>
                    {{ item.subtitle }}
                  </ListItemBodyLeftSubtitle>
                </template>
                <template v-if="role === item.value" #bodyRight>
                  <ListItemBodyRight>
                    <ListItemBodyRightCheckmark/>
                  </ListItemBodyRight>
                </template>
              </ListItemButton>
            </ListItem>
          </VList>
        </VSection>

        <VSection class="mt-4" list-bg-color="section-bg">
          <VList>
            <ListItem>
              <ListItemButton
                color="destructive-text"
                :active="!isSendingRequest"
                :disabled="isSendingRequest"
                @click="handleRemoveManager"
              >
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    {{ t('remove') }}
                  </ListItemBodyLeftLabel>
                </template>
              </ListItemButton>
            </ListItem>
          </VList>
        </VSection>
      </PagePaddings>
    </PageContent>
    <template #bottomBar>
      <PageBottomBarTransition>
        <PageBottomBar v-if="isPageEntered && query.role !== role">
          <VButton
            :palette="isSendingRequest ? 'disabled' : 'filled'"
            full-width
            :active="!isSendingRequest"
            :disabled="isSendingRequest"
            glass="apple"
            @click="updateManager({role, userId: query.user.id, appId})"
          >
            <template #icon>
              <ButtonLoadingIndicator :show="isSendingRequest"/>
            </template>
            <VTypo as="span" variant="body" weight="semibold">
              {{ t('button.update') }}
            </VTypo>
          </VButton>
        </PageBottomBar>
      </PageBottomBarTransition>
    </template>
  </PageRoot>
</template>
