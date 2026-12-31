<script setup lang="ts">
import { popup } from '@tma.js/sdk-vue';
import { Result } from '@workspace/result';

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
      removeFile: 'Remove file',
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
      removeFile: 'Убрать файл',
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

preloadAppSplashScreenPage({ appId: props.appId });
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <input
          ref="input"
          class="hidden"
          type="file"
          accept="image/svg+xml"
          @change="handleInputChange"
        >
        <VSection list-bg-color="section-bg">
          <template #header>
            <SectionHeader>
              {{ t('title') }}
            </SectionHeader>
          </template>

          <VList>
            <ListItem>
              <ListItemButton color="link" @click="inputRef?.click()">
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    {{ selectedFile ? t('inputButton.anotherFile') : t('inputButton.initialFile') }}
                  </ListItemBodyLeftLabel>
                </template>
              </ListItemButton>
            </ListItem>
            <ListItemTransition>
              <ListItem v-if="selectedFile">
                <ListItemStatic large>
                  <template #left>
                    <ListItemLeft size="icon">
                      <ListItemLeftIcon pad-left>
                        <ListItemLeftIconElement>
                          <VImage :src="selectedFile.url" :width="28" :height="28"/>
                        </ListItemLeftIconElement>
                      </ListItemLeftIcon>
                    </ListItemLeft>
                  </template>
                  <template #bodyLeftLabel>
                    <ListItemBodyLeftLabel>
                      {{ selectedFile.file.name }}
                    </ListItemBodyLeftLabel>
                  </template>
                  <template #bodyLeftSubtitle>
                    <ListItemBodyLeftSubtitle>
                      {{ (selectedFile.file.size / 1024).toFixed(1) }} KB
                    </ListItemBodyLeftSubtitle>
                  </template>
                  <template #bodyRight>
                    <ListItemBodyRight>
                      <ListItemBodyRightClear
                        :label="t('removeFile')"
                        @click="selectedFile = undefined"
                      />
                    </ListItemBodyRight>
                  </template>
                </ListItemStatic>
              </ListItem>
            </ListItemTransition>
          </VList>

          <template #footer>
            <SectionFooter>
              {{ t('footer') }}
            </SectionFooter>
          </template>
        </VSection>

        <UploadRules :data="data?.rules"/>

        <CollapseTransition>
          <section v-if="selectedFile">
            <SubsectionTitle>
              {{ t('preview') }}
            </SubsectionTitle>
            <RoundedPanel :class="cn.preview">
              <VImage :src="selectedFile.url" :width="80" :height="80"/>
            </RoundedPanel>
          </section>
        </CollapseTransition>
      </PagePaddings>
    </PageContent>
    <template #bottomBar>
      <PageBottomBarTransition>
        <PageBottomBar v-if="selectedFile">
          <VButton
            :active="!isUpdatingIcon"
            :disabled="isUpdatingIcon"
            :palette="isUpdatingIcon ? 'disabled' : 'filled'"
            full-width
            glass="apple"
            @click="handleSave"
          >
            <template #icon>
              <ButtonLoadingIndicator :show="isUpdatingIcon"/>
            </template>
            <VTypo as="span" variant="body" weight="medium">
              {{ t('uploadButton') }}
            </VTypo>
          </VButton>
        </PageBottomBar>
      </PageBottomBarTransition>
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
