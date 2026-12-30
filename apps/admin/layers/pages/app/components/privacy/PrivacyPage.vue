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
const platform = useTmaPlatform();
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
        <AutoSection list-bg-color="section-bg">
          <AutoList>
            <AutoListItem
              :clickable="platform.isMappedAndroid && !isLoading"
              @click="platform.isMappedAndroid && !isLoading
                ? (canBeInvitedToManage = !canBeInvitedToManage)
                : undefined"
            >
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  {{ t('invites.title') }}
                </AutoListItemBodyLeftLabel>
              </template>
              <template #bodyRight>
                <AutoListItemBodyRight>
                  <AutoSwitch
                    v-model:checked="canBeInvitedToManage"
                    :disabled="isLoading"
                    @click.stop
                  />
                </AutoListItemBodyRight>
              </template>
            </AutoListItem>
          </AutoList>
          <template #footer>
            <AutoSectionFooter>
              {{ t('invites.footer') }}
            </AutoSectionFooter>
          </template>
        </AutoSection>

        <AutoSection list-bg-color="section-bg" style="margin-top: 16px;">
          <AutoList>
            <AutoListItem
              :clickable="platform.isMappedAndroid && !isLoading"
              @click="platform.isMappedAndroid && !isLoading
                ? (canAcceptAppTransfers = !canAcceptAppTransfers)
                : undefined"
            >
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  {{ t('transfers.title') }}
                </AutoListItemBodyLeftLabel>
              </template>
              <template #bodyRight>
                <AutoListItemBodyRight>
                  <AutoSwitch
                    v-model:checked="canAcceptAppTransfers"
                    :disabled="isLoading"
                    @click.stop
                  />
                </AutoListItemBodyRight>
              </template>
            </AutoListItem>
          </AutoList>
          <template #footer>
            <AutoSectionFooter>
              {{ t('transfers.footer') }}
            </AutoSectionFooter>
          </template>
        </AutoSection>
      </PagePaddings>
    </PageContent>
    <template #footer>
      <BottomBarTransition>
        <BottomBar
          v-if="!isLoadingPageData && (
            pageData?.canAcceptAppTransfers !== canAcceptAppTransfers
            || pageData?.canBeInvitedToManage !== canBeInvitedToManage
          )"
        >
          <BottomBarInner>
            <AutoButton
              :palette="isLoading ? 'disabled' : 'filled'"
              full-width
              glass
              :disabled="isLoading"
              :active="!isLoading"
              @click="updatePermissions({
                canAcceptAppTransfers: canAcceptAppTransfers,
                canBeInvitedToManage: canBeInvitedToManage
              })"
            >
              <AutoTypography variant="body" weight="medium">
                {{ t('button.save') }}
              </AutoTypography>
            </AutoButton>
          </BottomBarInner>
        </BottomBar>
      </BottomBarTransition>
    </template>
  </PageRoot>
</template>
