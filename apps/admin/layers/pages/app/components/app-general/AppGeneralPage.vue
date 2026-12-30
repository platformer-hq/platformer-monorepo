<script setup lang="ts">
import { Result } from '@workspace/result';

import { UpdateAppDocument } from './operations';

const props = defineProps<{
  appId: number;
}>();

const { t } = useI18n({
  messages: {
    en: {
      button: {
        apply: 'Apply changes',
        titleWarning: 'Title is required',
      },
      errorToast: 'Failed to save the changes. Try again later',
      id: {
        footer: 'The application unique identifier',
        title: 'Identifier',
      },
      privacy: {
        footer: 'The visibility level determines which users can view the application',
        private: {
          subtitle: 'Only managers and test groups\' users',
          title: 'Private',
        },
        public: {
          subtitle: 'Everybody can open the app',
          title: 'Public',
        },
        title: 'Visibility level',
      },
      title: {
        footer: 'The public name of your application',
        placeholder: 'Application title',
        title: 'Title',
      },
    },
    ru: {
      button: {
        apply: 'Применить изменения',
        titleWarning: 'Заголовок обязателен',
      },
      errorToast: 'Не удалось сохранить изменения. Попробуйте позже',
      id: {
        footer: 'Уникальный идентификатор приложения',
        title: 'Идентификатор',
      },
      privacy: {
        footer: 'Уровень видимости определяет какие пользователи могут открыть приложение',
        private: {
          subtitle: 'Только менеджерам и пользователям тестовых групп',
          title: 'Приватное',
        },
        public: {
          subtitle: 'Приложение доступно всем',
          title: 'Публичное',
        },
        title: 'Уровень видимости',
      },
      title: {
        footer: 'Публичное название приложения',
        placeholder: 'Название приложения',
        title: 'Заголовок',
      },
    },
  },
});

const toastsStore = useToastsStore();
const isPageEntered = useIsCurrentPageEntered();

//#region Requests.
const emitQueryEvent = useEmitQueryEvent();
const { options: pageDataOptions } = useAppGeneralPageQueryMeta();
const { data: pageData } = useQuery(() => pageDataOptions(props.appId));
const { isLoading: isUpdatingApp, mutate: updateApp } = useResultMutation({
  key: [UpdateAppDocument],
  async mutation(options: {
    appId: number;
    privacy: LocalAppPrivacy;
    title: string;
  }, { apiGqlRequest }) {
    const result = await apiGqlRequest(UpdateAppDocument, {
      appId: options.appId,
      privacy: localAppPrivacyToApi(options.privacy),
      title: options.title,
    });
    return result.ok ? Result.ok(result.data.updateApp) : result;
  },
  onError() {
    hapticNotificationOccurred('error');
    toastsStore.show({ text: t('errorToast'), type: 'error' });
  },
  onSuccess({ privacy, title }, { appId }) {
    hapticNotificationOccurred('success');
    emitQueryEvent('appUpdated', { appId, privacy: apiAppPrivacyToLocal(privacy), title });
  },
});
//#endregion

const privacy = ref<LocalAppPrivacy>(pageData.value?.privacy || LocalAppPrivacy.Public);
const title = ref(pageData.value?.title.trim() || '');

const privacyLevels = computed(() => [{
  subtitle: t('privacy.public.subtitle'),
  title: t('privacy.public.title'),
  value: LocalAppPrivacy.Public,
}, {
  subtitle: t('privacy.private.subtitle'),
  title: t('privacy.private.title'),
  value: LocalAppPrivacy.Private,
}]);
const isDirty = computed(() => {
  return pageData.value
    ? privacy.value !== pageData.value.privacy || title.value.trim() !== pageData.value.title.trim()
    : false;
});
const isButtonDisabled = computed(() => (isUpdatingApp.value || !title.value));

watch(pageData, data => {
  if (data) {
    privacy.value = data.privacy;
    title.value = data.title.trim();
  }
});

preloadAppPage({ appId: props.appId });
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <AutoSection list-bg-color="section-bg">
          <template #header>
            <AutoSectionHeader>
              {{ t('id.title') }}
            </AutoSectionHeader>
          </template>
          <AutoList>
            <AutoListItem>
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  {{ appId }}
                </AutoListItemBodyLeftLabel>
              </template>
            </AutoListItem>
          </AutoList>
          <template #footer>
            <AutoSectionFooter>
              {{ t('id.footer') }}
            </AutoSectionFooter>
          </template>
        </AutoSection>

        <AutoSection list-bg-color="section-bg" style="margin-top: 16px">
          <template #header>
            <AutoSectionHeader>
              {{ t('title.title') }}
            </AutoSectionHeader>
          </template>
          <AutoList>
            <AutoListItem>
              <template v-if="pageData" #bodyLeftInput>
                <AutoListItemBodyLeftInput>
                  <AutoListItemBodyLeftInputElement
                    v-model="title"
                    :placeholder="t('title.placeholder')"
                  />
                </AutoListItemBodyLeftInput>
              </template>
              <template v-else #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  <TextShimmerBox :width="100"/>
                </AutoListItemBodyLeftLabel>
              </template>
            </AutoListItem>
          </AutoList>
          <template #footer>
            <AutoSectionFooter>
              {{ t('title.footer') }}
            </AutoSectionFooter>
          </template>
        </AutoSection>

        <AutoSection list-bg-color="section-bg" style="margin-top: 16px">
          <template #header>
            <AutoSectionHeader>
              {{ t('privacy.title') }}
            </AutoSectionHeader>
          </template>
          <AutoList>
            <AutoListItem
              v-for="item in privacyLevels"
              :key="item.value"
              large
              :clickable="!!pageData"
              @click="pageData && (privacy = item.value)"
            >
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  {{ item.title }}
                </AutoListItemBodyLeftLabel>
              </template>
              <template #bodyLeftSubtitle>
                <AutoListItemBodyLeftSubtitle :max-lines="1">
                  {{ item.subtitle }}
                </AutoListItemBodyLeftSubtitle>
              </template>
              <template v-if="pageData && privacy === item.value" #bodyRight>
                <AutoListItemBodyRight>
                  <AutoListItemBodyRightCheckmark/>
                </AutoListItemBodyRight>
              </template>
            </AutoListItem>
          </AutoList>
          <template #footer>
            <AutoSectionFooter>
              {{ t('privacy.footer') }}
            </AutoSectionFooter>
          </template>
        </AutoSection>
      </PagePaddings>
    </PageContent>
    <template #footer>
      <BottomBarTransition>
        <BottomBar v-if="isPageEntered && isDirty">
          <BottomBarInner>
            <AutoButton
              :palette="isButtonDisabled ? 'disabled' : 'filled'"
              full-width
              :active="!isButtonDisabled"
              :disabled="isButtonDisabled"
              glass
              @click="updateApp({appId, privacy, title: title.trim()})"
            >
              <AutoTypography variant="body" weight="semibold">
                {{ t(title ? 'button.apply' : 'button.titleWarning') }}
              </AutoTypography>
              <ButtonLoadingIndicator :show="isUpdatingApp"/>
            </AutoButton>
          </BottomBarInner>
        </BottomBar>
      </BottomBarTransition>
    </template>
  </PageRoot>
</template>
