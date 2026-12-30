<script setup lang="ts">
import { CreateAppDocument } from './operations';

const { t } = useI18n({
  messages: {
    en: {
      button: 'Create App',
      errorToast: 'Failed to create the application. Try again later',
      footer: 'Come up with a name for the app. It can be changed in the future',
      placeholder: 'optional',
      title: 'Application name',
    },
    ru: {
      button: 'Создать приложение',
      errorToast: 'Не удалось создать приложение. Попробуйте позже',
      footer: 'Придумайте название приложения. Его можно будет изменить в дальнейшем',
      placeholder: 'обязательно',
      title: 'Название приложения',
    },
  },
});
const toastsStore = useToastsStore();
const isPageEntered = useIsPageEntered(PageNames.CreateApp);
const emitQueryEvent = useEmitQueryEvent();
const { isLoading: isCreatingApp, mutate: createApp } = useResultMutation({
  key: [CreateAppDocument],
  mutation(options: { title: string }, { apiGqlRequest }) {
    return apiGqlRequest(CreateAppDocument, { title: options.title });
  },
  onError() {
    hapticNotificationOccurred('error');
    toastsStore.show({ text: t('errorToast'), type: 'error' });
  },
  onSuccess(data) {
    hapticNotificationOccurred('success');
    emitQueryEvent('appCreated', { appId: data.createApp.id });
    navigateToAppPage({ appId: data.createApp.id });
  },
});

const appName = ref('');
const isButtonEnabled = computed(() => {
  return appName.value.length > 0 && !isCreatingApp.value;
});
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
              <template #bodyLeftInput>
                <AutoListItemBodyLeftInput>
                  <AutoListItemBodyLeftInputElement
                    v-model="appName"
                    :placeholder="t('placeholder')"
                  />
                </AutoListItemBodyLeftInput>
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
        <BottomBar v-if="isPageEntered">
          <BottomBarInner>
            <AutoButton
              full-width
              glass
              :active="isButtonEnabled"
              :disabled="!isButtonEnabled"
              :palette="isButtonEnabled ? 'filled' : 'disabled'"
              @click="createApp({title: appName})"
            >
              <AutoTypography variant="body" weight="medium">
                {{t('button')}}
              </AutoTypography>
              <ButtonLoadingIndicator :show="isCreatingApp"/>
            </AutoButton>
          </BottomBarInner>
        </BottomBar>
      </BottomBarTransition>
    </template>
  </PageRoot>
</template>
