<script setup lang="ts">
import { openLink } from '@tma.js/sdk-vue';
import { Result } from '@workspace/result';

import HttpWarning from './_components/HttpWarning.vue';
import { UpdateAppUrlsDocument } from './operations';

const props = defineProps<{ appId: number }>();

const { t } = useI18n({
  messages: {
    en: {
      button: {
        apply: 'Apply changes',
        platformUrlInvalid: 'Invalid URL in {platform}',
        singleUrlInvalid: 'URL is invalid',
      },
      errorToast: 'Failed to save the changes. Try again later',
      learnMore: 'Learn more about URLs',
      platform: {
        placeholder: 'optional',
      },
      singleUrl: {
        footer: 'This URL will be applied to all Telegram clients.',
        placeholder: 'optional',
        title: 'Single URL',
      },
      telegram: {
        footer: 'List of URLs applicable to the Telegram mini-apps platform.',
      },
    },
    ru: {
      button: {
        apply: 'Применить изменения',
        platformUrlInvalid: 'Невалидная ссылка для {platform}',
        singleUrlInvalid: 'Ссылка невалидна',
      },
      errorToast: 'Не удалось сохранить изменения. Попробуйте позже',
      learnMore: 'Подробнее о ссылках',
      platform: {
        placeholder: 'опционально',
      },
      singleUrl: {
        footer: 'Эта ссылка будет применена ко всем клиентам Telegram.',
        placeholder: 'опционально',
        title: 'Единая ссылка',
      },
      telegram: {
        footer: 'Список ссылок, применимых к платформе мини-приложений Telegram.',
      },
    },
  },
});

const toastsStore = useToastsStore();
const isPageEntered = useIsCurrentPageEntered();

//#region Requests.
const { options: queryOptions, setData: setQueryData } = useAppUrlsPageQueryMeta();
const { data: pageData, isPending: isPageDataPending } = useQuery(() => queryOptions(props.appId));
const { isLoading: isUpdatingUrls, mutate: updateUrls } = useResultMutation({
  key: [UpdateAppUrlsDocument],
  async mutation(options: {
    appId: number;
    urls: { platformId: number; url: string }[];
  }, { apiGqlRequest }) {
    const result = await apiGqlRequest(UpdateAppUrlsDocument, {
      appId: options.appId,
      urls: options.urls.map(u => ({ platformID: u.platformId, url: u.url })),
    });
    return result.ok ? Result.ok(result.data.updateApp.urls) : result;
  },
  onError() {
    hapticNotificationOccurred('error');
    toastsStore.show({ text: t('errorToast'), type: 'error' });
  },
  onSuccess(newUrls, { appId }) {
    hapticNotificationOccurred('success');
    setQueryData(appId, data => ({
      ...data,
      app: data.app
        ? {
          ...data.app,
          urls: newUrls.map(item => ({
            platformId: item.platform.id,
            url: item.url,
          })),
        }
        : data.app,
    }));
  },
});
//#endregion

const isSingleUrl = ref(false);
const singleUrl = ref('');
const platformUrls = ref<{ [platformId: number]: string }>({});

const urls = computed<{ [platformId: number]: string }>(() => {
  if (isSingleUrl.value) {
    if (!pageData.value) {
      return {};
    }
    return pageData.value.platforms.reduce<Record<number, string>>((acc, platform) => {
      acc[platform.id] = singleUrl.value;
      return acc;
    }, {});
  }
  return platformUrls.value;
});
const vendors = computed(() => {
  return pageData.value
    ? pageData.value.platforms.reduce<{
      title: string;
      platforms: {
        id: number;
        title: string;
      }[];
    }[]>((acc, platform) => {
      const vendor = acc.find(item => item.title === platform.vendor);
      const vendorPlatform = { id: platform.id, title: platform.title };
      if (vendor) {
        vendor.platforms.push(vendorPlatform);
      } else {
        acc.push({ platforms: [vendorPlatform], title: platform.vendor });
      }
      return acc;
    }, [])
    : undefined;
});
const controlsEnabled = computed(() => (
  !!pageData.value
  && !isPageDataPending.value
  && !isUpdatingUrls.value
  && pageData.value.app?.role !== 'member'
));
const showWarning = computed(() => (
  Object.values(urls.value).some(v => v.trim().startsWith('http:'))
));
const isDirty = computed(() => {
  const dataUrls = pageData.value?.app?.urls;
  if (!dataUrls) {
    return false;
  }
  return Object.entries(urls.value).some(([platformId, url]) => {
    const platformIdNum = parseInt(platformId);
    const prev = dataUrls.find(item => item.platformId === platformIdNum);
    return !prev || prev.url !== url;
  });
});
const invalidUrl = computed(() => {
  if (isSingleUrl.value) {
    return singleUrl.value && !isValidUrl(singleUrl.value)
      ? { kind: 'single' as const }
      : undefined;
  }
  for (const platformId in urls.value) {
    const platformUrl = urls.value[platformId] || '';
    if (platformUrl && !isValidUrl(platformUrl)) {
      const platform = pageData.value?.platforms.find(p => p.id === Number(platformId));
      if (platform) {
        return { kind: 'platform' as const, platform: platform.title };
      }
    }
  }
  return undefined;
});
const isButtonEnabled = computed(() => (!isUpdatingUrls.value && !invalidUrl.value));

const docsLink = 'https://docs.mini-apps.store/separate-links';
const handleSave = () => {
  updateUrls({
    appId: props.appId,
    urls: Object.entries(urls.value).map(([plaformId, url]) => ({
      platformId: parseInt(plaformId),
      url,
    })),
  });
};

watch(pageData, data => {
  const dataUrls = data?.app?.urls;
  if (!dataUrls) {
    return;
  }
  const urlsOnly = dataUrls.map(u => u.url);
  const single = urlsOnly.every(u => (u || '') === (urlsOnly[0] || ''));
  isSingleUrl.value = single;
  singleUrl.value = (single ? urlsOnly[0] : undefined) || '';
  platformUrls.value = dataUrls.reduce<Record<number, string>>((acc, item) => {
    acc[item.platformId] = item.url;
    return acc;
  }, {});
}, { immediate: true });

preloadAppPage({ appId: props.appId });
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <VSection list-bg-color="section-bg">
          <VList>
            <SwitchListItem
              v-model:checked="isSingleUrl"
              :title="t('singleUrl.title')"
              :disabled="!controlsEnabled"
            />
          </VList>
        </VSection>

        <ScaleTransition mode="out-in">
          <LoadingIndicator
            v-if="!pageData"
            class="mt-4 mx-auto mb-0"
            color="subtitle-text"
            :size="24"
          />
          <div v-else-if="isSingleUrl" class="origin-top">
            <VSection list-bg-color="section-bg" class="mt-4">
              <VList>
                <ListItem>
                  <ListItemStatic>
                    <template #bodyLeftInput>
                      <ListItemBodyLeftInput>
                        <ListItemBodyLeftInputElement
                          v-model.trim="singleUrl"
                          :placeholder="t('singleUrl.placeholder')"
                          :disabled="!controlsEnabled"
                        />
                      </ListItemBodyLeftInput>
                    </template>
                  </ListItemStatic>
                </ListItem>
              </VList>
              <template #footer>
                <SectionFooter v-if="isSingleUrl">
                  {{ t('singleUrl.footer') }}
                  <a :class="cn.more" :href="docsLink" @click.prevent="openLink(docsLink)">
                    {{ t('learnMore') }}
                  </a>
                </SectionFooter>
              </template>
            </VSection>
            <HttpWarning :show="showWarning"/>
          </div>
          <div v-else class="origin-top">
            <VSection
              v-for="vendor in vendors"
              :key="vendor.title"
              list-bg-color="section-bg"
              class="mt-4"
            >
              <template #header>
                <SectionHeader>
                  {{ vendor.title }}
                </SectionHeader>
              </template>
              <VList>
                <ListItem v-for="item in vendor.platforms" :key="item.id">
                  <ListItemStatic>
                    <template #left>
                      <ListItemLeft :width="80">
                        <ListItemLeftLabel>
                          {{ item.title }}
                        </ListItemLeftLabel>
                      </ListItemLeft>
                    </template>
                    <template #bodyLeftInput>
                      <ListItemBodyLeftInput>
                        <ListItemBodyLeftInputElement
                          v-model.trim="platformUrls[item.id]"
                          :placeholder="t('singleUrl.placeholder')"
                          :disabled="!controlsEnabled"
                        />
                      </ListItemBodyLeftInput>
                    </template>
                  </ListItemStatic>
                </ListItem>
              </VList>
              <template #footer>
                <SectionFooter>
                  {{ t('telegram.footer') }}
                  <a :class="cn.more" :href="docsLink" @click.prevent="openLink(docsLink)">
                    {{ t('learnMore') }}
                  </a>
                </SectionFooter>
              </template>
            </VSection>
            <HttpWarning :show="showWarning"/>
          </div>
        </ScaleTransition>
      </PagePaddings>
    </PageContent>
    <template #bottomBar>
      <PageBottomBarTransition>
        <PageBottomBar v-if="isPageEntered && isDirty">
          <VButton
            :palette="isButtonEnabled ? 'filled' : 'disabled'"
            full-width
            :active="isButtonEnabled"
            :disabled="!isButtonEnabled"
            glass="apple"
            @click="handleSave"
          >
            <template #icon>
              <ButtonLoadingIndicator :show="isUpdatingUrls"/>
            </template>
            <VTypo as="span" variant="body" weight="semibold">
              {{ invalidUrl
                ? invalidUrl.kind === 'single'
                  ? t('button.singleUrlInvalid')
                  : t('button.platformUrlInvalid', {platform: invalidUrl.platform})
                : t('button.apply') }}
            </VTypo>
          </VButton>
        </PageBottomBar>
      </PageBottomBarTransition>
    </template>
  </PageRoot>
</template>

<style lang="scss" module="cn">
@layer components {
  .more {
    text-decoration: none;
    color: var(--link-color);

    @include mixins.clickable;
  }
}
</style>
