<script setup lang="ts">
import { Result } from '@workspace/result';

import { InviteToManageDocument } from './operations';

defineProps<{
  appId: number;
}>();

const userSelectionStore = useUserSelectionPageStore();
const { t } = useI18n({
  messages: {
    en: {
      errorToast: 'Failed to send the invite. Try again later',
      invite: 'Invite',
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
      errorToast: 'Не удалось отправить приглашение. Попробуйте позже',
      invite: 'Пригласить',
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
const { isLoading, mutate: invite } = useResultMutation({
  key: [InviteToManageDocument],
  async mutation(options: {
    appId: number;
    userId: number;
    role: LocalAppManagementInviteRole;
  }, { apiGqlRequest }) {
    const result = await apiGqlRequest(InviteToManageDocument, {
      appId: options.appId,
      role: localAppManagementInviteRoleToApi(options.role),
      userId: options.userId,
    });
    return result.ok ? Result.ok(result.data.createAppManagementInvite) : result;
  },
  onError() {
    hapticNotificationOccurred('error');
    toastsStore.show({ text: t('errorToast'), type: 'error' });
  },
  onSuccess({ from, id, role, to }, { appId }) {
    hapticNotificationOccurred('success');
    emitQueryEvent('appManagerInvited', {
      appId,
      invite: { from: from.name, id, role: apiAppManagementInviteRoleToLocal(role), to },
    });
    router.go(-1);
  },
});

const user = userSelectionStore.selectedUsers![0]!;

const roles = computed(() => [{
  subtitle: t('role.admin.subtitle'),
  title: t('role.admin.title'),
  value: LocalAppManagementInviteRole.Admin,
}, {
  subtitle: t('role.member.subtitle'),
  title: t('role.member.title'),
  value: LocalAppManagementInviteRole.Member,
}]);
const role = ref(LocalAppManagementInviteRole.Admin);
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
                  {{ user.name }}
                </AutoListItemBodyLeftLabel>
              </template>
              <template #bodyRight>
                <AutoListItemBodyRight>
                  <AutoListItemBodyRightLabel>
                    #{{ user.id }}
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
              :class="platform.isMappedIos && cn.roleIos"
              :clickable="platform.isMappedAndroid"
              @click="role = item.value"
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
              <template #bodyRight>
                <AutoListItemBodyRight>
                  <RadioAndroid
                    v-if="platform.isMappedAndroid"
                    v-model="role"
                    :value="item.value"
                  />
                  <AutoListItemBodyRightCheckmark v-else-if="role === item.value"/>
                </AutoListItemBodyRight>
              </template>
            </AutoListItem>
          </AutoList>
        </AutoSection>
      </PagePaddings>
    </PageContent>
    <template #footer>
      <BottomBarTransition>
        <BottomBar v-if="isPageEntered">
          <BottomBarInner>
            <AutoButton
              :palette="isLoading ? 'disabled' : 'filled'"
              full-width
              :active="!isLoading"
              :disabled="isLoading"
              glass
              @click="invite({role, userId: user.id, appId})"
            >
              <AutoTypography variant="body" weight="semibold">
                {{ t('invite') }}
              </AutoTypography>
              <ButtonLoadingIndicator :show="isLoading"/>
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
