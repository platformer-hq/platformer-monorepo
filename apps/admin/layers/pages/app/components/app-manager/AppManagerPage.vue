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
const platform = useTmaPlatform();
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
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <AutoSection list-bg-color="section-bg">
          <template #header>
            <AutoSectionHeader>
              {{ t('selectedUser.title') }}
            </AutoSectionHeader>
          </template>
          <AutoList>
            <AutoListItem>
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  {{ query.user.name }}
                </AutoListItemBodyLeftLabel>
              </template>
              <template #bodyRight>
                <AutoListItemBodyRight>
                  <AutoListItemBodyRightLabel>
                    #{{ query.user.id }}
                  </AutoListItemBodyRightLabel>
                </AutoListItemBodyRight>
              </template>
            </AutoListItem>
          </AutoList>
        </AutoSection>

        <AutoSection list-bg-color="section-bg" style="margin-top: 16px">
          <template #header>
            <AutoSectionHeader>
              {{ t('role.title') }}
            </AutoSectionHeader>
          </template>
          <AutoList>
            <AutoListItem
              v-for="item in roles"
              :key="item.value"
              large
              :variant="isSendingRequest ? 'placeholder' : undefined"
              :class="platform.isMappedIos && cn.roleIos"
              :clickable="platform.isMappedAndroid && !isSendingRequest"
              @click="!isSendingRequest && (role = item.value)"
            >
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  {{ item.title }}
                </AutoListItemBodyLeftLabel>
              </template>
              <template #bodyLeftSubtitle>
                <AutoListItemBodyLeftSubtitle>
                  {{ item.subtitle }}
                </AutoListItemBodyLeftSubtitle>
              </template>
              <template v-if="role === item.value" #bodyRight>
                <AutoListItemBodyRight>
                  <AutoListItemBodyRightCheckmark/>
                </AutoListItemBodyRight>
              </template>
            </AutoListItem>
          </AutoList>
        </AutoSection>

        <AutoSection style="margin-top: 16px" list-bg-color="section-bg">
          <AutoList>
            <AutoListItem
              variant="destructive"
              :clickable="!isSendingRequest"
              @click="!isSendingRequest && handleRemoveManager()"
            >
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  {{ t('remove') }}
                </AutoListItemBodyLeftLabel>
              </template>
            </AutoListItem>
          </AutoList>
        </AutoSection>
      </PagePaddings>
    </PageContent>
    <template #footer>
      <BottomBarTransition>
        <BottomBar v-if="isPageEntered && query.role !== role">
          <BottomBarInner>
            <AutoButton
              :palette="isSendingRequest ? 'disabled' : 'filled'"
              full-width
              :active="!isSendingRequest"
              :disabled="isSendingRequest"
              glass
              @click="updateManager({role, userId: query.user.id, appId})"
            >
              <AutoTypography variant="body" weight="semibold">
                {{ t('button.update') }}
              </AutoTypography>
              <ButtonLoadingIndicator :show="isSendingRequest"/>
            </AutoButton>
          </BottomBarInner>
        </BottomBar>
      </BottomBarTransition>
    </template>
  </PageRoot>
</template>

<style lang="scss" module="cn">
@layer components {
  .roleIos {
    @include mixins.clickable;
  }
}
</style>
