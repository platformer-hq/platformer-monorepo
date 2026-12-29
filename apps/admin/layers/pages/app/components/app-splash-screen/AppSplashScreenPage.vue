<script setup lang="ts">
import { popup } from '@tma.js/sdk-vue';
import { Result } from '@workspace/result';

import { useAppSplashScreenPageQueryMeta } from './composables/useAppSplashScreenPageQueryMeta';
import defaultIconUrl from './default-icon.svg';
import { ResetAppSplashScreenIconDocument } from './operations';

const props = defineProps<{
  appId: number;
}>();

const { t } = useI18n({
  messages: {
    en: {
      editButton: {
        title: 'Upload new icon',
      },
      resetButton: {
        title: 'Reset icon',
      },
      resetPopup: {
        message: 'Are you sure you want to reset the icon? The launcher will use the default one then.',
      },
      title: 'Current icon',
    },
    ru: {
      editButton: {
        title: 'Загрузить новую иконку',
      },
      resetButton: {
        title: 'Сбросить иконку',
      },
      resetPopup: {
        message: 'Вы уверены, что хотите сбросить иконку? Тогда лаунчер будет использовать иконку по умолчанию.',
      },
      title: 'Текущая иконка',
    },
  },
});
const platform = useTmaPlatform();

//#region Requests.
const { options: queryOptions, setData: setQueryData } = useAppSplashScreenPageQueryMeta();
const { setData: setUploadPageQueryData } = useAppSplashScreenUploadPageQueryMeta();
const { data } = useQuery(() => queryOptions(props.appId));
const { isLoading: isResettingIcon, mutate: resetIcon } = useResultMutation({
  key: [ResetAppSplashScreenIconDocument],
  async mutation(options: { appId: number }, { apiGqlRequest }) {
    const result = await apiGqlRequest(ResetAppSplashScreenIconDocument, { appId: options.appId });
    return result.ok ? Result.ok({ iconUrl: result.data.updateApp.splashScreenIconUrl }) : result;
  },
  onError() {
    hapticNotificationOccurred('error');
    // FIXME: error popup
  },
  onSuccess({ iconUrl }) {
    setQueryData(props.appId, data => (
      data ? { ...data, iconUrl: iconUrl || undefined } : data
    ));
    setUploadPageQueryData(props.appId, data => (
      data ? { ...data, iconUrl: iconUrl || undefined } : data
    ));
    hapticNotificationOccurred('success');
  },
});
//#endregion

const iconUrl = computed(() => (
  data.value
    ? data.value.iconUrl || defaultIconUrl
    : undefined
));

const handleReset = async () => {
  const buttonId = await popup.show({
    buttons: [
      { id: 'ok', type: 'ok' },
      { id: 'cancel', type: 'cancel' },
    ],
    message: t('resetPopup.message'),
  });
  if (buttonId === 'ok') {
    resetIcon({ appId: props.appId });
  }
};

preloadAppSplashScreenUploadPage({ appId: props.appId });
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <AutoTypography
          :class="[cn.title, platform.isMappedIos ? cn.titleIos : cn.titleAndroid]"
          color="subtitle-text"
          variant="subheadline1"
          weight="semibold"
        >
          {{ t('title') }}
        </AutoTypography>
        <AutoRoundedPanel :class="cn.preview">
          <ProgressiveImage
            v-if="iconUrl"
            v-slot="{isError, isLoaded, onError, onLoad, src, srcset}"
            :src="iconUrl"
            :width="80"
            :height="80"
          >
            <ProgressiveImageTransition>
              <ProgressiveImagePlaceholder v-if="isError"/>
            </ProgressiveImageTransition>
            <ProgressiveImageElement
              v-bind="{ src, srcset, onError, show: isLoaded }"
              fit="contain"
              @ready="onLoad"
            />
          </ProgressiveImage>
        </AutoRoundedPanel>

        <AutoSection class="mt-4" list-bg-color="section-bg">
          <AutoList>
            <AutoListItem
              :variant="isResettingIcon ? 'placeholder' : 'accent'"
              clickable
              @click="!isResettingIcon && navigateToAppSplashScreenUploadPage({ appId })"
            >
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  {{ t('editButton.title') }}
                </AutoListItemBodyLeftLabel>
              </template>
            </AutoListItem>
            <AutoListItemTransition>
              <AutoListItem
                v-if="data?.iconUrl"
                :variant="isResettingIcon ? 'placeholder' : 'destructive'"
                clickable
                @click="!isResettingIcon && handleReset()"
              >
                <template #bodyLeftLabel>
                  <AutoListItemBodyLeftLabel>
                    {{ t('resetButton.title') }}
                  </AutoListItemBodyLeftLabel>
                </template>
              </AutoListItem>
            </AutoListItemTransition>
          </AutoList>
        </AutoSection>
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>

<style lang="scss" module="cn">
@layer components {
  .title {
    margin: 16px 0 8px;
  }

  .titleIos {
    padding-left: 16px;
  }

  .titleAndroid {
    padding-left: 20px;
  }

  .preview {
    background-color: var(--section-bg-color);
    height: 200px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>
