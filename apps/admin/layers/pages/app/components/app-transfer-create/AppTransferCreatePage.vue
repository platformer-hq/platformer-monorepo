<script setup lang="ts">
import { Result } from '@workspace/result';

import { CreateAppTransferRequestDocument } from './operations';

const props = defineProps<{
  appId: number;
}>();

const { t } = useI18n({
  messages: {
    en: {
      button: 'Create transfer request',
      footer: 'After accepting the application transfer request, this user will become the owner, and you will be assigned as an administrator.',
      title: 'Selected user',
    },
    ru: {
      button: 'Создать запрос на перенос',
      footer: 'После принятия запроса на перенос, этот пользователь станет его владельцем, а Вы будете назначены администратором.',
      title: 'Выбранный пользователь',
    },
  },
});
const router = useRouter();
const user = useUserSelectionPageStore().selectedUsers![0]!;
const { setData: setAppTransferPageQueryData } = useAppTransferPageQueryMeta();
const { isLoading: isCreatingTransferRequest, mutate: createTransferRequest } = useResultMutation({
  key: [CreateAppTransferRequestDocument],
  async mutation(options: { appId: number; userId: number }, { apiGqlRequest }) {
    const result = await apiGqlRequest(CreateAppTransferRequestDocument, {
      appId: options.appId,
      toUserId: options.userId,
    });
    return result.ok ? Result.ok(result.data.createAppTransferRequest) : result;
  },
  onError() {
    hapticNotificationOccurred('error');
  },
  onSuccess({ from, id, to }) {
    hapticNotificationOccurred('success');
    setAppTransferPageQueryData(props.appId, prev => ({
      ...prev,
      transferRequest: { from, id, to },
    }));
    router.back();
  },
});

preloadAppTransferPage({ appId: props.appId });
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <AutoSection list-bg-color="section-bg">
          <template #header>
            <AutoSectionHeader>
              {{ t('title') }}
            </AutoSectionHeader>
          </template>
          <AutoList>
            <AutoListItem>
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  {{ user.name }}
                  <ColorBox as="span" color="subtitle-text">
                    #{{ user.id }}
                  </ColorBox>
                </AutoListItemBodyLeftLabel>
              </template>
            </AutoListItem>
          </AutoList>
          <template #footer>
            <AutoSectionFooter>
              {{ t('footer') }}
            </AutoSectionFooter>
          </template>
        </AutoSection>
      </PagePaddings>
    </PageContent>
    <template #footer>
      <BottomBarTransition>
        <BottomBar>
          <PageContent>
            <BottomBarInner>
              <AutoButton
                palette="filled"
                full-width
                :active="!isCreatingTransferRequest"
                :disabled="isCreatingTransferRequest"
                glass
                @click="createTransferRequest({appId, userId: user.id})"
              >
                <AutoTypography variant="body" weight="medium">
                  {{ t('button') }}
                </AutoTypography>
                <ButtonLoadingIndicator :show="isCreatingTransferRequest"/>
              </AutoButton>
            </BottomBarInner>
          </PageContent>
        </BottomBar>
      </BottomBarTransition>
    </template>
  </PageRoot>
</template>
