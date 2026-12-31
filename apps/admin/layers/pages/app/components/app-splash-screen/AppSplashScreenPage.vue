<script setup lang="ts">
import { popup } from '@tma.js/sdk-vue';
import { Result } from '@workspace/result';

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
      errorToast: 'Failed to reset the icon. Try again later',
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
      errorToast: 'Не удалось сбросить иконку. Попробуйте позже',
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
const toastsStore = useToastsStore();

//#region Requests.
const emitQueryEvent = useEmitQueryEvent();
const { options: queryOptions } = useAppSplashScreenPageQueryMeta();
const { data } = useQuery(() => queryOptions(props.appId));
const { isLoading: isResettingIcon, mutate: resetIcon } = useResultMutation({
  key: [ResetAppSplashScreenIconDocument],
  async mutation(options: { appId: number }, { apiGqlRequest }) {
    const result = await apiGqlRequest(ResetAppSplashScreenIconDocument, { appId: options.appId });
    return result.ok ? Result.ok({ iconUrl: result.data.updateApp.splashScreenIconUrl }) : result;
  },
  onError() {
    hapticNotificationOccurred('error');
    toastsStore.show({ text: t('errorToast'), type: 'error' });
  },
  onSuccess({ iconUrl }, { appId }) {
    emitQueryEvent('appSplashScreenIconUpdated', { appId, iconUrl: iconUrl || undefined });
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
preloadAppPage({ appId: props.appId });
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <VTypo
          :class="cn.title"
          color="subtitle-text"
          variant="subheadline1"
          weight="semibold"
        >
          {{ t('title') }}
        </VTypo>
        <RoundedPanel :class="cn.preview">
          <VImage v-if="iconUrl" :src="iconUrl" :width="80" :height="80"/>
        </RoundedPanel>

        <VSection class="mt-4" list-bg-color="section-bg">
          <VList>
            <ListItem>
              <ListItemButton
                :color="isResettingIcon ? 'subtitle-text' : 'link'"
                :active="!isResettingIcon"
                :disabled="isResettingIcon"
                @click="navigateToAppSplashScreenUploadPage({ appId })"
              >
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    {{ t('editButton.title') }}
                  </ListItemBodyLeftLabel>
                </template>
              </ListItemButton>
            </ListItem>
            <ListItemTransition>
              <ListItem v-if="data?.iconUrl">
                <ListItemButton
                  :color="isResettingIcon ? 'subtitle-text' : 'destructive-text'"
                  :active="!isResettingIcon"
                  :disabled="isResettingIcon"
                  @click="handleReset"
                >
                  <template #bodyLeftLabel>
                    <ListItemBodyLeftLabel>
                      {{ t('resetButton.title') }}
                    </ListItemBodyLeftLabel>
                  </template>
                </ListItemButton>
              </ListItem>
            </ListItemTransition>
          </VList>
        </VSection>
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>

<style lang="scss" module="cn">
@layer components {
  .title {
    margin: 16px 0 8px;

    @include platform.apple {
      padding-left: 16px;
    }

    @include platform.common {
      padding-left: 20px;
    }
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
