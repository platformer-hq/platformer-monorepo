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
const isPageEntered = useIsCurrentPageEntered();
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

preloadAppsPage();
// The app doesn't exist yet, but the page component is the same for any identifier.
preloadAppPage({ appId: 0 });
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
                <template #bodyLeftInput>
                  <ListItemBodyLeftInput>
                    <ListItemBodyLeftInputElement
                      v-model="appName"
                      :placeholder="t('placeholder')"
                    />
                  </ListItemBodyLeftInput>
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
            full-width
            glass="apple"
            :active="isButtonEnabled"
            :disabled="!isButtonEnabled"
            :palette="isButtonEnabled ? 'filled' : 'disabled'"
            @click="createApp({title: appName})"
          >
            <template #icon>
              <ButtonLoadingIndicator :show="isCreatingApp"/>
            </template>
            <VTypo as="span" variant="body" weight="medium">
              {{t('button')}}
            </VTypo>
          </VButton>
        </PageBottomBar>
      </PageBottomBarTransition>
    </template>
  </PageRoot>
</template>
