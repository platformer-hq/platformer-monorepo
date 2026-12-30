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
const platform = useTmaPlatform();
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
const urlsTransition = createReversibleTransition({
  animatedProperties: { opacity: [0, 1], transform: ['scale(0.98)', 'scale(1)'] },
  animationOptions: { duration: 200, easing: 'ease-out' },
});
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
        <AutoSection list-bg-color="section-bg">
          <AutoList>
            <AutoListItem
              :clickable="platform.isMappedAndroid && controlsEnabled"
              @click="platform.isMappedAndroid && controlsEnabled && (isSingleUrl = !isSingleUrl)"
            >
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  {{ t('singleUrl.title') }}
                </AutoListItemBodyLeftLabel>
              </template>
              <template #bodyRight>
                <AutoListItemBodyRight>
                  <AutoSwitch
                    v-model:checked="isSingleUrl"
                    :disabled="!controlsEnabled"
                    @click.stop
                  />
                </AutoListItemBodyRight>
              </template>
            </AutoListItem>
          </AutoList>
        </AutoSection>

        <Transition v-bind="urlsTransition" :css="false" mode="out-in">
          <AutoLoadingIndicator v-if="!pageData" class="mt-4 mx-auto mb-0 text-(--subtitle-text-color)" :size="24"/>
          <div v-else-if="isSingleUrl" class="origin-top">
            <AutoSection list-bg-color="section-bg" class="mt-4">
              <AutoList>
                <AutoListItem>
                  <template #bodyLeftInput>
                    <AutoListItemBodyLeftInput>
                      <AutoListItemBodyLeftInputElement
                        v-model.trim="singleUrl"
                        :placeholder="t('singleUrl.placeholder')"
                        :disabled="!controlsEnabled"
                      />
                    </AutoListItemBodyLeftInput>
                  </template>
                </AutoListItem>
              </AutoList>
              <template #footer>
                <AutoSectionFooter v-if="isSingleUrl">
                  {{ t('singleUrl.footer') }}
                  <a :class="cn.more" :href="docsLink" @click.prevent="openLink(docsLink)">
                    {{ t('learnMore') }}
                  </a>
                </AutoSectionFooter>
              </template>
            </AutoSection>
            <HttpWarning :show="showWarning"/>
          </div>
          <div v-else class="origin-top">
            <AutoSection
              v-for="vendor in vendors"
              :key="vendor.title"
              list-bg-color="section-bg"
              class="mt-4"
            >
              <template #header>
                <AutoSectionHeader>
                  {{ vendor.title }}
                </AutoSectionHeader>
              </template>
              <AutoList>
                <AutoListItem v-for="item in vendor.platforms" :key="item.id">
                  <template #left>
                    <AutoListItemLeft :width="80">
                      <AutoListItemLeftLabel>
                        {{ item.title }}
                      </AutoListItemLeftLabel>
                    </AutoListItemLeft>
                  </template>
                  <template #bodyLeftInput>
                    <AutoListItemBodyLeftInput>
                      <AutoListItemBodyLeftInputElement
                        v-model.trim="platformUrls[item.id]"
                        :placeholder="t('singleUrl.placeholder')"
                        :disabled="!controlsEnabled"
                      />
                    </AutoListItemBodyLeftInput>
                  </template>
                </AutoListItem>
              </AutoList>
              <template #footer>
                <AutoSectionFooter>
                  {{ t('telegram.footer') }}
                  <a :class="cn.more" :href="docsLink" @click.prevent="openLink(docsLink)">
                    {{ t('learnMore') }}
                  </a>
                </AutoSectionFooter>
              </template>
            </AutoSection>
            <HttpWarning :show="showWarning"/>
          </div>
        </Transition>
      </PagePaddings>
    </PageContent>
    <template #footer>
      <BottomBarTransition>
        <BottomBar v-if="isPageEntered && isDirty">
          <BottomBarInner>
            <AutoButton
              :palette="isButtonEnabled ? 'filled' : 'disabled'"
              full-width
              :active="isButtonEnabled"
              :disabled="!isButtonEnabled"
              glass
              @click="handleSave"
            >
              <AutoTypography variant="body" weight="semibold">
                {{ invalidUrl
                  ? invalidUrl.kind === 'single'
                    ? t('button.singleUrlInvalid')
                    : t('button.platformUrlInvalid', {platform: invalidUrl.platform})
                  : t('button.apply') }}
              </AutoTypography>
              <ButtonLoadingIndicator :show="isUpdatingUrls"/>
            </AutoButton>
          </BottomBarInner>
        </BottomBar>
      </BottomBarTransition>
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
