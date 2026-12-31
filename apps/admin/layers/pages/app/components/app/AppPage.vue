<script setup lang="ts">
import { popup } from '@tma.js/sdk-vue';
import {
  IconSquareArrowDownFill28,
  IconAdvancedSettings30,
  IconUsers30,
  IconTelegram24,
  IconSurveys30,
  IconPersonLineDottedFill28,
  IconLink30,
  IconEyeFillIOS28,
  IconDataAndStorage30,
  IconBinOutline28,
  IconFunction24,
} from '@workspace/icons';
import { Result } from '@workspace/result';

import type { AnyColor } from '~ui-kit/types';

import AppIcon from './_components/AppIcon.vue';
import { AppPageDataDocument, DeleteAppDocument } from './operations';

const props = defineProps<{
  appId: number;
}>();

const createIconComponent = <C extends Component>(component: C, size?: number) => ({
  component,
  kind: 'component' as const,
  size,
});
const createCustomIconComponent = <C extends Component>(
  component: C,
  size: number,
  bgColor: AnyColor,
) => ({ bgColor, component, kind: 'custom' as const, size });

const GeneralIcon = createIconComponent(IconAdvancedSettings30);
const ManagersIcon = createIconComponent(IconUsers30);
const TestGroupsIcon = createIconComponent(IconSurveys30);
const URLsIcon = createIconComponent(IconLink30);
const CacheIcon = createIconComponent(IconDataAndStorage30, 24);
const TransferIcon = createCustomIconComponent(IconPersonLineDottedFill28, 20, '#34C759');
const TelegramIcon = createCustomIconComponent(IconTelegram24, 20, '#007AFF');
const SplashScreenIcon = createCustomIconComponent(IconSquareArrowDownFill28, 22, '#FF2D55');
const UrlViewerIcon = createCustomIconComponent(IconEyeFillIOS28, 22, '#FF2D55');
const ServerlessFunctionsIcon = createCustomIconComponent(IconFunction24, 20, '#36a7d2');

const router = useRouter();
const { t } = useI18n({
  messages: {
    en: {
      common: {
        functions: 'Functions',
        general: 'General',
        managers: 'Managers',
        splashScreen: 'Splash Screen',
        testGroups: 'Test Groups',
        transfer: 'Transfer',
        urls: 'URLs',
      },
      deleteApp: 'Delete application',
      errorToast: 'Failed to delete the application. Try again later',
      integrations: {
        tg: 'Telegram',
        title: 'Integrations',
      },
      popup: {
        delete: {
          cancel: 'Cancel',
          confirm: 'Delete',
          message: 'Are you sure you want to delete the application? This action is irreversible.',
          title: 'Confirm app deletion',
        },
      },
      utils: {
        cache: 'Caching',
        title: 'Utilities',
        urlViewer: 'URL Viewer',
      },
    },
    ru: {
      common: {
        functions: 'Функции',
        general: 'Основная информация',
        managers: 'Менеджеры',
        splashScreen: 'Сплеш-скрин',
        testGroups: 'Тестовые группы',
        transfer: 'Передача приложения',
        urls: 'Ссылки',
      },
      deleteApp: 'Удалить приложение',
      errorToast: 'Не удалось удалить приложение. Попробуйте позже',
      integrations: {
        tg: 'Telegram',
        title: 'Интеграции',
      },
      popup: {
        delete: {
          cancel: 'Отмена',
          confirm: 'Удалить',
          message: 'Вы уверены, что хотите удалить приложение? Это действие необратимо.',
          title: 'Подтвердите удаление приложения',
        },
      },
      utils: {
        cache: 'Кеширование',
        title: 'Утилиты',
        urlViewer: 'Обозреватель ссылок',
      },
    },
  },
});
const toastsStore = useToastsStore();
const request = useMakeApiGqlRequest();
const emitQueryEvent = useEmitQueryEvent();
const { data: appData, isPending: isLoadingApp } = useQuery(withQueryEvents({
  key: [AppPageDataDocument, props.appId],
  async query() {
    const { app } = Result.unwrap(await request(AppPageDataDocument, { appID: props.appId }));
    return app
      ? { id: app.id, role: apiAppRoleToLocal(app.currentUserRole), title: app.title }
      : null;
  },
}, {
  appUpdated(event, query) {
    query.setData(data => (
      data?.id === event.appId ? { ...data, title: event.title } : data
    ));
  },
}));
const { isLoading: isDeletingApp, mutate: deleteApp } = useResultMutation({
  key: [DeleteAppDocument],
  mutation(options: { appId: number }, { apiGqlRequest }) {
    return apiGqlRequest(DeleteAppDocument, { appID: options.appId });
  },
  onError() {
    hapticNotificationOccurred('error');
    toastsStore.show({ text: t('errorToast'), type: 'error' });
  },
  onSuccess(_, { appId }) {
    hapticNotificationOccurred('success');
    emitQueryEvent('appDeleted', { appId });
    router.back();
  },
});

const isSendingRequest = computed(() => isLoadingApp.value || isDeletingApp.value);
const sections = computed(() => [
  {
    items: [
      { icon: GeneralIcon, navigate: navigateToAppGeneralPage, preload: preloadAppGeneralPage, title: t('common.general') },
      { icon: ManagersIcon, navigate: navigateToAppManagersPage, preload: preloadAppManagersPage, title: t('common.managers') },
      { icon: URLsIcon, navigate: navigateToAppUrlsPage, preload: preloadAppUrlsPage, title: t('common.urls') },
      { icon: TestGroupsIcon, navigate: navigateToAppTestGroupsPage, preload: preloadAppTestGroupsPage, title: t('common.testGroups') },
      { icon: TransferIcon, navigate: navigateToAppTransferPage, preload: preloadAppTransferPage, title: t('common.transfer') },
      { icon: SplashScreenIcon, navigate: navigateToAppSplashScreenPage, preload: preloadAppSplashScreenPage, title: t('common.splashScreen') },
      { icon: ServerlessFunctionsIcon, navigate: navigateToAppFunctionsPage, preload: preloadAppFunctionsPage, title: t('common.functions') },
    ],
  },
  {
    items: [
      { icon: TelegramIcon, navigate: navigateToAppTgPage, preload: preloadAppTgPage, title: t('integrations.tg') },
    ],
    title: t('integrations.title'),
  },
  {
    items: [
      { icon: UrlViewerIcon, navigate: navigateToAppUrlViewerPage, preload: preloadAppUrlViewerPage, title: t('utils.urlViewer') },
      { icon: CacheIcon, navigate: navigateToAppCachePage, preload: preloadAppCachePage, title: t('utils.cache') },
    ],
    title: t('utils.title'),
  },
] as const);

const handleDelete = async () => {
  const response = await popup.show({
    buttons: [
      { id: 'no', text: t('popup.delete.cancel'), type: 'default' },
      { id: 'yes', text: t('popup.delete.confirm'), type: 'destructive' },
    ],
    message: t('popup.delete.message'),
    title: t('popup.delete.title'),
  });
  if (response === 'yes') {
    deleteApp({ appId: props.appId });
  }
};

watch(sections, sections => {
  for (const section of sections) {
    for (const item of section.items) {
      item.preload({ appId: props.appId });
    }
  }
}, { deep: true, immediate: true });

preloadAppsPage();
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <AppIcon class="block my-0 mx-auto rounded-[20px] mb-3"/>
        <VTypo
          as="h1"
          variant="title2"
          class="text-center mt-0 mx-0 mb-4"
          weight="semibold"
        >
          <template v-if="appData">
            {{ appData.title }}
          </template>
          <TextShimmerBox v-else :width="130"/>
          <span class="text-hint">
            ·
            <template v-if="appData">
              #{{ appData.id }}
            </template>
            <TextShimmerBox v-else :width="50"/>
          </span>
        </VTypo>
        <VSection
          v-for="(section, sectionIdx) in sections"
          :key="sectionIdx"
          list-bg-color="section-bg"
          :class="sectionIdx && cn.sectionOffsetTop"
        >
          <template v-if="'title' in section" #header>
            <SectionHeader>
              {{ section.title }}
            </SectionHeader>
          </template>
          <VList>
            <ListItem v-for="item in section.items" :key="item.title">
              <ListItemButton
                :color="isSendingRequest ? 'subtitle-text' : undefined"
                :active="!isSendingRequest"
                :disabled="isSendingRequest"
                @click="item.navigate({ appId })"
              >
                <template #left>
                  <ListItemLeft size="icon">
                    <ListItemLeftIcon pad-left>
                      <ListItemLeftIconElement
                        rounded
                        :style="item.icon.kind === 'custom' ? {
                          background: anyColorToCssColor(item.icon.bgColor),
                          color: 'white',
                        } : undefined"
                      >
                        <component
                          :is="item.icon.component"
                          :size="item.icon.kind === 'custom' ? item.icon.size : undefined"
                        />
                      </ListItemLeftIconElement>
                    </ListItemLeftIcon>
                  </ListItemLeft>
                </template>
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    {{ item.title }}
                  </ListItemBodyLeftLabel>
                </template>
                <template #bodyRight>
                  <ListItemBodyRight>
                    <ListItemBodyRightChevron/>
                  </ListItemBodyRight>
                </template>
              </ListItemButton>
            </ListItem>
          </VList>
        </VSection>
        <VSection :class="cn.sectionOffsetTop" list-bg-color="section-bg">
          <VList>
            <ListItem>
              <ListItemButton
                :color="isSendingRequest ? 'subtitle-text' : 'destructive-text'"
                :active="!isSendingRequest"
                :disabled="isSendingRequest"
                @click="handleDelete"
              >
                <template #left>
                  <ListItemLeft size="icon">
                    <ListItemLeftIcon pad-left>
                      <ListItemLeftIconElement>
                        <IconBinOutline28/>
                      </ListItemLeftIconElement>
                    </ListItemLeftIcon>
                  </ListItemLeft>
                </template>
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    {{ t('deleteApp') }}
                  </ListItemBodyLeftLabel>
                </template>
              </ListItemButton>
            </ListItem>
          </VList>
        </VSection>
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>

<style lang="scss" module="cn">
@layer components {
  .sectionOffsetTop {
    margin-top: 16px;
  }
}
</style>
