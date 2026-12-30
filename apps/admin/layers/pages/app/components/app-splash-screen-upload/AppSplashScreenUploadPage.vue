<script setup lang="ts">
import { popup } from '@tma.js/sdk-vue';
import { Result } from '@workspace/result';

import ButtonLoadingIndicator from '~/components/ButtonLoadingIndicator.vue';

import SubsectionTitle from './_components/SubsectionTitle.vue';
import UploadRules from './_components/UploadRules.vue';
import { useAppSplashScreenUploadPageQueryMeta } from './composables/useAppSplashScreenUploadPageQueryMeta';
import { UpdateAppSplashScreenIconDocument } from './operations';

const props = defineProps<{
  appId: number;
}>();

const { t } = useI18n({
  messages: {
    en: {
      errorToast: 'Failed to upload the icon. Try again later',
      footer: 'Select an SVG icon to display in the Platformer launcher.',
      inputButton: {
        anotherFile: 'Select another file',
        initialFile: 'Select file',
      },
      maxSizePopup: {
        message: 'File size exceeds the allowed size {maxSize}KB.',
      },
      preview: 'Preview',
      title: 'Icon',
      uploadButton: 'Save changes',
    },
    ru: {
      errorToast: 'Не удалось загрузить иконку. Попробуйте позже',
      footer: 'Выберите SVG-иконку для отображения в лаунчере Платформера.',
      inputButton: {
        anotherFile: 'Выбрать другой файл',
        initialFile: 'Выбрать файл',
      },
      maxSizePopup: {
        message: 'Размер файла превышает допустимый размер в {maxSize}KB.',
      },
      preview: 'Превью',
      title: 'Иконка',
      uploadButton: 'Сохранить изменения',
    },
  },
});
const toastsStore = useToastsStore();
const router = useRouter();

//#region Requests.
const emitQueryEvent = useEmitQueryEvent();
const { options: queryOptions } = useAppSplashScreenUploadPageQueryMeta();
const { data } = useQuery(() => queryOptions(props.appId));
const { isLoading: isUpdatingIcon, mutate: updateIcon } = useResultMutation({
  key: [UpdateAppSplashScreenIconDocument],
  async mutation(options: { appId: number; svg: string }, { apiGqlRequest }) {
    const result = await apiGqlRequest(UpdateAppSplashScreenIconDocument, {
      appId: options.appId,
      svg: options.svg,
    });
    return result.ok ? Result.ok({ iconUrl: result.data.updateApp.splashScreenIconUrl }) : result;
  },
  onError() {
    hapticNotificationOccurred('error');
    toastsStore.show({ text: t('errorToast'), type: 'error' });
  },
  onSuccess({ iconUrl }, { appId }) {
    selectedFile.value = undefined;
    emitQueryEvent('appSplashScreenIconUpdated', { appId, iconUrl: iconUrl || undefined });
    hapticNotificationOccurred('success');
    router.back();
  },
});
//#endregion
const inputRef = useTemplateRef('input');

const selectedFile = ref<{
  url: string;
  file: File;
}>();

const handleInputChange = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) {
    return;
  }
  const maxSize = data.value?.rules.maxSize || 0;
  if (file.size > maxSize * 1024) {
    await popup.show({ message: t('maxSizePopup.message', { maxSize }) });
  } else {
    selectedFile.value = {
      file,
      url: URL.createObjectURL(file),
    };
  }
  input.value = '';
};
const handleSave = () => {
  const file = selectedFile.value?.file;
  if (!file) {
    return;
  }
  const reader = new FileReader();
  reader.onload = e => {
    const r = e.target?.result;
    if (typeof r === 'string') {
      updateIcon({ appId: props.appId, svg: r });
    }
  };
  reader.readAsText(file);
};
const previewTransition = createReversibleTransition({
  animatedProperties({ el, transition }) {
    return reverseTransitionKeyframesIfLeave({
      height: ['0px', el.clientHeight + 'px'],
      opacity: [0, 1],
      overflow: ['hidden', 'hidden'],
    }, transition);
  },
  animationOptions: { duration: 300, easing: 'ease-out' },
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
            <AutoListItem variant="accent" clickable @click="inputRef?.click()">
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  {{ selectedFile ? t('inputButton.anotherFile') : t('inputButton.initialFile') }}
                  <input
                    v-show="false"
                    ref="input"
                    type="file"
                    accept="image/svg+xml"
                    :multiple="false"
                    @change="handleInputChange"
                  >
                </AutoListItemBodyLeftLabel>
              </template>
            </AutoListItem>
            <ListItemTransition>
              <AutoListItem v-if="selectedFile" large>
                <template #left>
                  <AutoListItemLeft>
                    <AutoListItemLeftIcon pad-left>
                      <AutoListItemLeftIconElement>
                        <ProgressiveImage
                          v-slot="{isError, isLoaded, onError, onLoad, src, srcset}"
                          :src="selectedFile.url"
                          :width="28"
                          :height="28"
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
                      </AutoListItemLeftIconElement>
                    </AutoListItemLeftIcon>
                  </AutoListItemLeft>
                </template>
                <template #bodyLeftLabel>
                  <AutoListItemBodyLeftLabel>
                    {{ selectedFile.file.name }}
                  </AutoListItemBodyLeftLabel>
                </template>
                <template #bodyLeftSubtitle>
                  <AutoListItemBodyLeftSubtitle>
                    {{ (selectedFile.file.size / 1024).toFixed(1) }} KB
                  </AutoListItemBodyLeftSubtitle>
                </template>
                <template #bodyRight>
                  <AutoListItemBodyRight>
                    <AutoListItemBodyRightClear @click="selectedFile = undefined"/>
                  </AutoListItemBodyRight>
                </template>
              </AutoListItem>
            </ListItemTransition>
          </AutoList>

          <template #footer>
            <AutoSectionFooter>
              {{ t('footer') }}
            </AutoSectionFooter>
          </template>
        </AutoSection>

        <UploadRules :data="data?.rules"/>

        <Transition v-bind="previewTransition" :css="false">
          <section v-if="selectedFile">
            <SubsectionTitle>
              {{ t('preview') }}
            </SubsectionTitle>
            <AutoRoundedPanel :class="cn.preview">
              <ProgressiveImage
                v-slot="{isError, isLoaded, onError, onLoad, src, srcset}"
                :src="selectedFile.url"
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
          </section>
        </Transition>
      </PagePaddings>
    </PageContent>
    <template #footer>
      <BottomBarTransition>
        <BottomBar v-if="selectedFile">
          <BottomBarInner>
            <AutoButton
              :active="!isUpdatingIcon"
              :disabled="isUpdatingIcon"
              :palette="isUpdatingIcon ? 'disabled' : 'filled'"
              full-width
              glass
              @click="handleSave"
            >
              <AutoTypography variant="body" weight="medium">
                {{ t('uploadButton') }}
              </AutoTypography>
              <ButtonLoadingIndicator :show="isUpdatingIcon"/>
            </AutoButton>
          </BottomBarInner>
        </BottomBar>
      </BottomBarTransition>
    </template>
  </PageRoot>
</template>

<style lang="scss" module="cn">
@layer components {
  .preview {
    background-color: var(--section-bg-color);
    height: 200px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>
