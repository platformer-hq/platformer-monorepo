<script setup lang="ts">
import { popup } from '@tma.js/sdk-vue';

import { ResetAppCacheDocument } from './operations';

const props = defineProps<{ appId: number }>();

const { locale, t } = useI18n({
  messages: {
    en: {
      date: {
        title: 'Cache reset date',
        value: {
          never: 'never',
        },
      },
      errorToast: 'Failed to reset the cache. Try again later',
      popup: {
        cancel: 'Cancel',
        confirm: 'Reset cache',
        message: 'Are you sure you want to reset the application cache?',
        title: 'Confirm cache reset',
      },
      reset: {
        button: 'Reset URL cache',
        footer: 'Resetting the cache will update the app URLs by appending a special query parameter, forcing Telegram clients to load the latest assets from your URLs',
      },
    },
    ru: {
      date: {
        title: 'Дата сброса кеша',
        value: {
          never: 'Никогда',
        },
      },
      errorToast: 'Не удалось сбросить кеш. Попробуйте позже',
      popup: {
        cancel: 'Отмена',
        confirm: 'Сбросить кеш',
        message: 'Вы уверены, что хотите сбросить кеш приложения?',
        title: 'Подтвердите сброс кеша',
      },
      reset: {
        button: 'Сбросить кеш',
        footer: 'Сброс кеша приведет к обновлению ссылок на приложение при помощи добавления специального query-параметра, вынуждающего клиент Telegram загрузить самое актуальное состояние по указанным ссылкам',
      },
    },
  },
});

const toastsStore = useToastsStore();
const { options: queryOptions, setData: setQueryData } = useAppCachePageQueryMeta();
const { data: pageData, isPending: isLoadingApp } = useQuery(() => queryOptions(props.appId));
const { isLoading: isResettingCache, mutate: resetCache } = useResultMutation({
  key: [ResetAppCacheDocument],
  mutation(options: { appId: number }, { apiGqlRequest }) {
    return apiGqlRequest(ResetAppCacheDocument, { appID: options.appId });
  },
  onError() {
    hapticNotificationOccurred('error');
    toastsStore.show({ text: t('errorToast'), type: 'error' });
  },
  onSuccess({ updateApp: { urlsCacheResetAt } }, { appId }) {
    hapticNotificationOccurred('success');
    setQueryData(appId, data => (
      data
        ? { ...data, urlsCacheResetAt: urlsCacheResetAt ? new Date(urlsCacheResetAt) : undefined }
        : data
    ));
  },
});

const isSendingRequest = computed(() => isLoadingApp.value || isResettingCache.value);

const handleReset = async () => {
  const response = await popup.show({
    buttons: [
      { id: 'no', text: t('popup.cancel'), type: 'default' },
      { id: 'yes', text: t('popup.confirm'), type: 'default' },
    ],
    message: t('popup.message'),
    title: t('popup.title'),
  });
  if (response === 'yes') {
    resetCache({ appId: props.appId });
  }
};

preloadAppPage({ appId: props.appId });
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <VSection list-bg-color="section-bg">
          <VList>
            <ListItem>
              <ListItemButton
                :color="isSendingRequest ? 'subtitle-text' : 'link'"
                :active="!isSendingRequest"
                :disabled="isSendingRequest"
                @click="handleReset"
              >
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    {{ t('reset.button') }}
                  </ListItemBodyLeftLabel>
                </template>
              </ListItemButton>
            </ListItem>
            <ListItem>
              <ListItemStatic large>
                <template #bodyLeft>
                  <ListItemBodyLeft reversed>
                    <template #subtitle>
                      <ListItemBodyLeftSubtitle>
                        {{ t('date.title') }}
                      </ListItemBodyLeftSubtitle>
                    </template>
                    <template #label>
                      <ListItemBodyLeftLabel>
                        <template v-if="pageData">
                          {{ pageData?.urlsCacheResetAt?.toLocaleString(locale, {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                            hour: 'numeric',
                            minute: 'numeric',
                            second: 'numeric',
                            weekday: 'short'
                          }) || t('date.value.never') }}
                        </template>
                        <TextShimmerBox v-else :width="90"/>
                      </ListItemBodyLeftLabel>
                    </template>
                  </ListItemBodyLeft>
                </template>
              </ListItemStatic>
            </ListItem>
          </VList>
          <template #footer>
            <SectionFooter>
              {{ t('reset.footer') }}
            </SectionFooter>
          </template>
        </VSection>
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>
