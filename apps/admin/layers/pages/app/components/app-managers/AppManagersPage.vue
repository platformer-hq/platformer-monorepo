<script setup lang="ts">
import { popup } from '@tma.js/sdk-vue';

import InvitesSection from './_components/InvitesSection.vue';
import ManagersSection from './_components/ManagersSection.vue';
import { RevokeManageInviteDocument } from './operations';

const props = defineProps<{
  appId: number;
}>();

const { t } = useI18n({
  messages: {
    en: {
      removeInviteConfirmPopup: {
        button: {
          cancel: 'Cancel',
          confirm: 'Delete',
        },
        message: 'Are you sure you want to delete the invite?',
        title: 'Confirm invite removal',
      },
      role: {
        admin: 'Admin',
        member: 'Member',
        owner: 'Owner',
      },
    },
    ru: {
      removeInviteConfirmPopup: {
        button: {
          cancel: 'Отмена',
          confirm: 'Удалить',
        },
        message: 'Вы уверены, что хотите удалить приглашение?',
        title: 'Подтвердите удаление приглашения',
      },
      role: {
        admin: 'Админ',
        member: 'Менеджер',
        owner: 'Владелец',
      },
    },
  },
});
const navigateToUserSelection = useNavigateToUserSelectionPage();
const queryMeta = useAppManagersPageQueryMeta();
const { data, isPending } = useQuery(() => queryMeta.options(props.appId));
const { isLoading: isRevokingInvite, mutate: revokeManageInvite } = useResultMutation({
  key: [RevokeManageInviteDocument],
  mutation(options: { inviteId: number }, { apiGqlRequest }) {
    return apiGqlRequest(RevokeManageInviteDocument, { inviteId: options.inviteId });
  },
  onError() {
    hapticNotificationOccurred('error');
  },
  onSettled() {
    revokingInviteId.value = undefined;
  },
  onSuccess(_, { inviteId }) {
    hapticNotificationOccurred('success');
    queryMeta.setData(props.appId, prev => (
      prev
        ? { ...prev, invites: prev.invites.filter(item => item.id !== inviteId) }
        : prev
    ));
  },
});

const revokingInviteId = ref<number>();
const isReadonly = computed(() => !data.value || !isEditorRole(data.value.currentUser.role));

const handleInvite = () => {
  navigateToUserSelection({
    autoConfirmOnLimit: true,
    canBeInvitedToManage: true,
    excludedUserIds: data.value
      ? [
        ...data.value.managers.map(m => m.user.id),
        ...data.value.invites.map(item => item.to.id),
      ]
      : [],
    limit: 1,
    onConfirmAction: {
      appId: props.appId,
      kind: 'navigate-to',
      page: PageNames.AppManagerInvite,
      replace: true,
    },
  });
};
const handleRemoveInvite = async (id: number) => {
  const response = await popup.show({
    buttons: [
      { id: 'no', text: t('removeInviteConfirmPopup.button.cancel'), type: 'default' },
      { id: 'yes', text: t('removeInviteConfirmPopup.button.confirm'), type: 'destructive' },
    ],
    message: t('removeInviteConfirmPopup.message'),
    title: t('removeInviteConfirmPopup.title'),
  });
  if (response === 'yes') {
    revokeManageInvite({ inviteId: id });
    revokingInviteId.value = id;
  }
};
const createManagerNavOptions = (manager: NonNullable<typeof data.value>['managers'][number]) => ({
  appId: props.appId,
  role: manager.role,
  user: { id: manager.user.id, name: manager.user.name },
});
const handleManagerClick = (managerId: number) => {
  const manager = data.value?.managers.find(m => m.user.id === managerId);
  if (manager) {
    navigateToAppManagerPage(createManagerNavOptions(manager));
  }
};

watch(data, data => {
  if (data && isEditorRole(data.currentUser.role)) {
    preloadUserSelectionPage();
    preloadAppManagerInvitePage({ appId: props.appId });
    if (data.managers[0]) {
      preloadAppManagerPage(createManagerNavOptions(data.managers[0]));
    }
  }
}, { immediate: true });

preloadAppPage({ appId: props.appId });
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <ManagersSection
          :enabled="!isRevokingInvite && !isPending"
          :readonly="isReadonly"
          :managers="data?.managers.map(m => ({
            id: m.user.id,
            name: m.user.name,
            isOwner: m.role === 'owner',
            role: {
              owner: t('role.owner'),
              admin: t('role.admin'),
              member: t('role.member'),
            }[m.role],
          }))"
          @invite="handleInvite"
          @manager-click="handleManagerClick($event.managerId)"
        />

        <InvitesSection
          :enabled="!isRevokingInvite && !isPending"
          :readonly="isReadonly"
          :invites="data?.invites.map(invite => ({
            ...invite,
            role: {
              admin: t('role.admin'),
              member: t('role.member'),
            }[invite.role],
          }))"
          :revoking-invite-id="revokingInviteId"
          @remove="handleRemoveInvite($event.inviteId)"
        />
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>
