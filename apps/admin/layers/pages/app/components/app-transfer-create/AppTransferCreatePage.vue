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
const isPageEntered = useIsCurrentPageEntered();
const user = useUserSelectionPageStore().selectedUsers![0]!;
const emitQueryEvent = useEmitQueryEvent();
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
  onSuccess({ id, to }, { appId }) {
    hapticNotificationOccurred('success');
    emitQueryEvent('appTransferRequestCreated', { appId, transferRequest: { id, to } });
    router.back();
  },
});

preloadAppTransferPage({ appId: props.appId });
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <VSection list-bg-color="section-bg">
          <template #header>
            <SectionHeader>
              {{ t('title') }}
            </SectionHeader>
          </template>
          <VList>
            <ListItem>
              <ListItemStatic>
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    {{ user.name }}
                    <ColorBox as="span" text="subtitle-text">
                      #{{ user.id }}
                    </ColorBox>
                  </ListItemBodyLeftLabel>
                </template>
              </ListItemStatic>
            </ListItem>
          </VList>
          <template #footer>
            <SectionFooter>
              {{ t('footer') }}
            </SectionFooter>
          </template>
        </VSection>
      </PagePaddings>
    </PageContent>
    <template #bottomBar>
      <PageBottomBarTransition>
        <PageBottomBar v-if="isPageEntered">
          <VButton
            palette="filled"
            full-width
            :active="!isCreatingTransferRequest"
            :disabled="isCreatingTransferRequest"
            glass="apple"
            @click="createTransferRequest({appId, userId: user.id})"
          >
            <template #icon>
              <ButtonLoadingIndicator :show="isCreatingTransferRequest"/>
            </template>
            <VTypo as="span" variant="body" weight="medium">
              {{ t('button') }}
            </VTypo>
          </VButton>
        </PageBottomBar>
      </PageBottomBarTransition>
    </template>
  </PageRoot>
</template>
