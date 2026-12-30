<script setup lang="ts">
import { Translation } from '#i18n';

import { UpdateAppTelegramDataDocument } from './operations';

const props = defineProps<{ appId: number }>();

const { t } = useI18n({
  messages: {
    en: {
      apply: 'Apply changes',
      botId: {
        footer: 'Having a mini application based on Telegram Mini Apps, you should set this value equal to the bound Telegram Bot identifier. Otherwise, Platformer will not be able to display your application due to inability to verify init data, sent to your mini app using init data {link}.',
        placeholder: 'Telegram Bot ID identifier',
        title: 'Telegram Bot ID',
      },
      errorToast: 'Failed to save the changes. Try again later',
    },
    ru: {
      apply: 'Применить изменения',
      botId: {
        footer: 'Имея мини-приложения в Telegram Mini Apps, здесь необходимо установить идентификатор связанного бота Telegram. В противном случае, Платформер не сможет отобразить Ваше приложение ввиду невозможности проверить данные инициализации используя, {link}.',
        placeholder: 'Идентификатор Telegram Bot ID',
        title: 'Telegram Bot ID',
      },
      errorToast: 'Не удалось сохранить изменения. Попробуйте позже',
    },
  },
});
const toastsStore = useToastsStore();
const isPageEntered = useIsCurrentPageEntered();
const { options: queryOptions, setData: setQueryData } = useAppTgIntegrationPageQueryMeta();
const { data } = useQuery(() => queryOptions(props.appId));
const { isLoading: isUpdatingApp, mutate: updateApp } = useResultMutation({
  key: [UpdateAppTelegramDataDocument],
  mutation(options: { appId: number; botId?: number }, { apiGqlRequest }) {
    return apiGqlRequest(UpdateAppTelegramDataDocument, {
      appId: options.appId,
      telegramBotID: options.botId,
    });
  },
  onError() {
    hapticNotificationOccurred('error');
    toastsStore.show({ text: t('errorToast'), type: 'error' });
  },
  onSuccess({ updateApp: { telegramBotID } }, { appId }) {
    hapticNotificationOccurred('success');
    setQueryData(appId, data => (
      data
        ? { ...data, botId: telegramBotID || undefined }
        : data
    ));
  },
});

const readonly = computed(() => data.value?.role === 'member');
const initialBotId = computed(() => (data.value?.botId?.toString() || ''));

const botId = ref(initialBotId.value);

const isDirty = computed(() => botId.value !== initialBotId.value);

watch(data, data => {
  if (data) {
    botId.value = data.botId?.toString() || '';
  }
});
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <AutoSection list-bg-color="section-bg">
          <template #header>
            <AutoSectionHeader>
              {{ t('botId.title') }}
            </AutoSectionHeader>
          </template>
          <AutoList>
            <AutoListItem>
              <template v-if="data" #bodyLeftInput>
                <AutoListItemBodyLeftInput>
                  <AutoListItemBodyLeftInputElement
                    v-model="botId"
                    type="number"
                    min="1"
                    :disabled="isUpdatingApp || readonly"
                    :placeholder="t('botId.placeholder')"
                  />
                </AutoListItemBodyLeftInput>
              </template>
              <template v-else #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  <TextShimmerBox :width="160"/>
                </AutoListItemBodyLeftLabel>
              </template>
            </AutoListItem>
          </AutoList>
          <template #footer>
            <AutoSectionFooter>
              <Translation keypath="botId.footer">
                <template #link>
                  <ExternalLink href="https://docs.telegram-mini-apps.com/platform/init-data#using-telegram-public-key">
                    Third Party Validation
                  </ExternalLink>
                </template>
              </Translation>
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
              :palette="isUpdatingApp ? 'disabled' : 'filled'"
              full-width
              :disabled="isUpdatingApp"
              :active="!isUpdatingApp"
              glass
              @click="updateApp({appId, botId: parseInt(botId) || undefined})"
            >
              <AutoTypography variant="body" weight="semibold">
                {{ t('apply') }}
              </AutoTypography>
              <ButtonLoadingIndicator :show="isUpdatingApp"/>
            </AutoButton>
          </BottomBarInner>
        </BottomBar>
      </BottomBarTransition>
    </template>
  </PageRoot>
</template>
