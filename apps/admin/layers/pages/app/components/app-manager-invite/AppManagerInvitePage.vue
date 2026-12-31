<script setup lang="ts">
import { Result } from '@workspace/result';

import { InviteToManageDocument } from './operations';

const props = defineProps<{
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
                    {{ user.name }}
                  </ListItemBodyLeftLabel>
                </template>
                <template #bodyRight>
                  <ListItemBodyRight>
                    <ListItemBodyRightLabel>
                      #{{ user.id }}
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
                role="radio"
                :aria-checked="role === item.value"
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
                <template #bodyRight>
                  <ListItemBodyRight>
                    <!-- Both are rendered, the one of the other platform is hidden. -->
                    <span :class="cn.radio">
                      <VRadio :model-value="role" :value="item.value" inert/>
                    </span>
                    <span v-if="role === item.value" :class="cn.checkmark">
                      <ListItemBodyRightCheckmark/>
                    </span>
                  </ListItemBodyRight>
                </template>
              </ListItemButton>
            </ListItem>
          </VList>
        </VSection>
      </PagePaddings>
    </PageContent>
    <template #bottomBar>
      <PageBottomBarTransition>
        <PageBottomBar v-if="isPageEntered">
          <VButton
            :palette="isLoading ? 'disabled' : 'filled'"
            full-width
            :active="!isLoading"
            :disabled="isLoading"
            glass="apple"
            @click="invite({role, userId: user.id, appId})"
          >
            <template #icon>
              <ButtonLoadingIndicator :show="isLoading"/>
            </template>
            <VTypo as="span" variant="body" weight="semibold">
              {{ t('invite') }}
            </VTypo>
          </VButton>
        </PageBottomBar>
      </PageBottomBarTransition>
    </template>
  </PageRoot>
</template>

<style lang="scss" module="cn">
@layer components {
  .radio {
    @include platform.apple {
      display: none;
    }
  }

  .checkmark {
    @include platform.common {
      display: none;
    }
  }
}
</style>
