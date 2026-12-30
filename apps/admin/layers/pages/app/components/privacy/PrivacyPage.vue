<script setup lang="ts">
import { UpdatePermissionsDocument } from './operations';

const { t } = useI18n({
  messages: {
    en: {
      button: {
        save: 'Save',
      },
      errorToast: 'Failed to save the changes. Try again later',
      invites: {
        footer: 'Allows other users to invite you to manager their applications',
        title: 'App management',
      },
      transfers: {
        footer: 'Allows other users to send you transfer requests related to their applications',
        title: 'App transfers',
      },
    },
    ru: {
      button: {
        save: 'Сохранить',
      },
      errorToast: 'Не удалось сохранить изменения. Попробуйте позже',
      invites: {
        footer: 'Разрешает другим пользователям приглашать Вас к управлению их приложениями',
        title: 'Управление приложениями',
      },
      transfers: {
        footer: 'Разрешает другим пользователям отправлять Вам запросы на передачу их приложений',
        title: 'Перенос приложений',
      },
    },
  },
});

const toastsStore = useToastsStore();
const { options: queryOptions, setData: setQueryData } = usePrivacyPageQueryMeta();
const { data: pageData, isPending: isLoadingPageData } = useQuery(queryOptions);
const { isLoading: isUpdating, mutate: updatePermissions } = useResultMutation({
  mutation(
    options: { canAcceptAppTransfers: boolean; canBeInvitedToManage: boolean },
    { apiGqlRequest },
  ) {
    return apiGqlRequest(UpdatePermissionsDocument, {
      canAcceptAppTransfers: options.canAcceptAppTransfers,
      canBeInvitedToManage: options.canBeInvitedToManage,
    });
  },
  onError(error) {
    hapticNotificationOccurred('error');
    toastsStore.show({ text: t('errorToast'), type: 'error' });
    console.error(error);
  },
  onSuccess(_, variables) {
    hapticNotificationOccurred('success');
    setQueryData({
      canAcceptAppTransfers: variables.canAcceptAppTransfers,
      canBeInvitedToManage: variables.canBeInvitedToManage,
    });
  },
});

const isLoading = computed(() => isLoadingPageData.value || isUpdating.value);
const canAcceptAppTransfers = ref(pageData.value?.canAcceptAppTransfers || false);
const canBeInvitedToManage = ref(pageData.value?.canBeInvitedToManage || false);

watch(pageData, data => {
  if (data) {
    canAcceptAppTransfers.value = data.canAcceptAppTransfers;
    canBeInvitedToManage.value = data.canBeInvitedToManage;
  }
});

preloadHomePage();
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <VSection list-bg-color="section-bg">
          <VList>
            <SwitchListItem
              v-model:checked="canBeInvitedToManage"
              :title="t('invites.title')"
              :disabled="isLoading"
            />
          </VList>
          <template #footer>
            <SectionFooter>
              {{ t('invites.footer') }}
            </SectionFooter>
          </template>
        </VSection>

        <VSection list-bg-color="section-bg" class="mt-4">
          <VList>
            <SwitchListItem
              v-model:checked="canAcceptAppTransfers"
              :title="t('transfers.title')"
              :disabled="isLoading"
            />
          </VList>
          <template #footer>
            <SectionFooter>
              {{ t('transfers.footer') }}
            </SectionFooter>
          </template>
        </VSection>
      </PagePaddings>
    </PageContent>
    <template #bottomBar>
      <PageBottomBarTransition>
        <PageBottomBar
          v-if="!isLoadingPageData && (
            pageData?.canAcceptAppTransfers !== canAcceptAppTransfers
            || pageData?.canBeInvitedToManage !== canBeInvitedToManage
          )"
        >
          <VButton
            :palette="isLoading ? 'disabled' : 'filled'"
            full-width
            glass="apple"
            :disabled="isLoading"
            :active="!isLoading"
            @click="updatePermissions({
              canAcceptAppTransfers: canAcceptAppTransfers,
              canBeInvitedToManage: canBeInvitedToManage
            })"
          >
            <VTypo as="span" variant="body" weight="medium">
              {{ t('button.save') }}
            </VTypo>
          </VButton>
        </PageBottomBar>
      </PageBottomBarTransition>
    </template>
  </PageRoot>
</template>
