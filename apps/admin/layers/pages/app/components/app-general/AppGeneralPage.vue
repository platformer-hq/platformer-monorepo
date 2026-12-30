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
        <VSection list-bg-color="section-bg">
          <template #header>
            <SectionHeader>
              {{ t('id.title') }}
            </SectionHeader>
          </template>
          <VList>
            <ListItem>
              <ListItemStatic>
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    {{ appId }}
                  </ListItemBodyLeftLabel>
                </template>
              </ListItemStatic>
            </ListItem>
          </VList>
          <template #footer>
            <SectionFooter>
              {{ t('id.footer') }}
            </SectionFooter>
          </template>
        </VSection>

        <VSection list-bg-color="section-bg" class="mt-4">
          <template #header>
            <SectionHeader>
              {{ t('title.title') }}
            </SectionHeader>
          </template>
          <VList>
            <ListItem>
              <ListItemStatic>
                <template v-if="pageData" #bodyLeftInput>
                  <ListItemBodyLeftInput>
                    <ListItemBodyLeftInputElement
                      v-model="title"
                      :placeholder="t('title.placeholder')"
                    />
                  </ListItemBodyLeftInput>
                </template>
                <template v-else #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    <TextShimmerBox :width="100"/>
                  </ListItemBodyLeftLabel>
                </template>
              </ListItemStatic>
            </ListItem>
          </VList>
          <template #footer>
            <SectionFooter>
              {{ t('title.footer') }}
            </SectionFooter>
          </template>
        </VSection>

        <VSection list-bg-color="section-bg" class="mt-4">
          <template #header>
            <SectionHeader>
              {{ t('privacy.title') }}
            </SectionHeader>
          </template>
          <VList>
            <ListItem v-for="item in privacyLevels" :key="item.value">
              <ListItemButton
                large
                role="radio"
                :aria-checked="!!pageData && privacy === item.value"
                :active="!!pageData"
                :disabled="!pageData"
                @click="privacy = item.value"
              >
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    {{ item.title }}
                  </ListItemBodyLeftLabel>
                </template>
                <template #bodyLeftSubtitle>
                  <ListItemBodyLeftSubtitle :max-lines="1">
                    {{ item.subtitle }}
                  </ListItemBodyLeftSubtitle>
                </template>
                <template v-if="pageData && privacy === item.value" #bodyRight>
                  <ListItemBodyRight>
                    <ListItemBodyRightCheckmark/>
                  </ListItemBodyRight>
                </template>
              </ListItemButton>
            </ListItem>
          </VList>
          <template #footer>
            <SectionFooter>
              {{ t('privacy.footer') }}
            </SectionFooter>
          </template>
        </VSection>
      </PagePaddings>
    </PageContent>
    <template #bottomBar>
      <PageBottomBarTransition>
        <PageBottomBar v-if="isPageEntered && isDirty">
          <VButton
            :palette="isButtonDisabled ? 'disabled' : 'filled'"
            full-width
            :active="!isButtonDisabled"
            :disabled="isButtonDisabled"
            glass="apple"
            @click="updateApp({appId, privacy, title: title.trim()})"
          >
            <template #icon>
              <ButtonLoadingIndicator :show="isUpdatingApp"/>
            </template>
            <VTypo as="span" variant="body" weight="semibold">
              {{ t(title ? 'button.apply' : 'button.titleWarning') }}
            </VTypo>
          </VButton>
        </PageBottomBar>
      </PageBottomBarTransition>
    </template>
  </PageRoot>
</template>
