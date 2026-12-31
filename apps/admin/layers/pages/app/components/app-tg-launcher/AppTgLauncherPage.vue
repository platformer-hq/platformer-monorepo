<script setup lang="ts">
import { copyTextToClipboard } from '@tma.js/sdk-vue';

const props = defineProps<{
  appId: number;
}>();

const { t } = useI18n({
  messages: {
    en: {
      button: {
        copied: 'Copied!',
        copy: 'Copy Launcher URL',
      },
      fallbackUrl: {
        footer: 'URL to use if something goes wrong with Platformer. Ensures the user can still access the application even if Platformer is unavailable.',
        title: 'Fallback URL',
      },
      initTimeout: {
        footer: 'Time in milliseconds to load data from Platformer. If the timeout is reached, the launcher uses the Fallback URL to display the application. If the fallback URL is not specified, the load error page will be displayed. Default is 5,000.',
        title: 'Init timeout',
      },
      launcherUrl: {
        footer: 'Use this link as your mini app link in {\'@\'}BotFather.',
        title: 'Launcher URL',
      },
      loadTimeout: {
        footer: 'Time in milliseconds for your application to load. If the specified time runs out, the launcher displays a load error. Default is 10,000.',
        title: 'Load timeout',
      },
      optional: 'optional',
      queryLp: {
        footer: 'Enabling this option, launch parameters will be passed to the URL query parameters instead of its hash part. In turn, it allows you to use Server-Side Rendering (SSR).',
        title: 'Pass launch parameters to query',
      },
    },
    ru: {
      button: {
        copied: 'Скопировано!',
        copy: 'Скопировать ссылку на лаунчер',
      },
      fallbackUrl: {
        footer: 'Ссылка, которую нужно использовать в случае неработоспособности Платформера. Устанавливая это значение, Вы можете быть уверены, что пользователи смогут зайти в приложение, даже если Платформер недоступен.',
        title: 'Fallback URL',
      },
      initTimeout: {
        footer: 'Время в миллисекундах для загрузки данных с сервера Платформера. Если тайм-аут был достигнут, лаунчер использует Fallback URL для показа приложения. Если fallback URL не указан, лаунчер отобразит страницу с ошибкой. Значение по умолчанию: 5,000.',
        title: 'Тайм-аут инициализации',
      },
      launcherUrl: {
        footer: 'Используйте эту ссылку в качестве ссылки на мини-приложение в {\'@\'}BotFather.',
        title: 'Ссылка на лаунчер',
      },
      loadTimeout: {
        footer: 'Время в миллисекундах, которое дается Вашему мини-приложения для загрузки. Если указанное время истекает, лаунчер отобразит ошибку. Значение по умолчанию: 10,000.',
        title: 'Тайм-аут загрузки',
      },
      optional: 'опционально',
      queryLp: {
        footer: 'Включение этой опции приведёт к передаче параметров запуска в query-параметры URL-адреса, а не в его хэш-часть. В свою очередь, это позволит использовать Server-Side Rendering (SSR).',
        title: 'Параметры запуска в query',
      },
    },
  },
});

const displayCopied = ref(false);
const { mutate: copy } = useMutation({
  key: ['copy-launcher-url-to-clipboard'],
  mutation: copyTextToClipboard,
  onError() {
    hapticNotificationOccurred('error');
  },
  onSuccess() {
    hapticNotificationOccurred('success');
    displayCopied.value = true;
    setTimeout(() => {
      displayCopied.value = false;
    }, 1000);
  },
});

const isPageEntered = useIsCurrentPageEntered();
const queryLp = ref(false);
const fallbackUrl = ref('');
const initTimeout = ref('');
const loadTimeout = ref('');
const baseUrl = computed(() => `https://tgl.mini-apps.store/?app_id=${props.appId}`);
const fields = computed(() => [{
  footer: t('queryLp.footer'),
  param: 'query_lp',
  ref: queryLp,
  title: t('queryLp.title'),
}, {
  footer: t('fallbackUrl.footer'),
  param: 'fallback_url',
  ref: fallbackUrl,
  title: t('fallbackUrl.title'),
}, {
  footer: t('initTimeout.footer'),
  param: 'init_timeout',
  ref: initTimeout,
  title: t('initTimeout.title'),
  type: 'number',
}, {
  footer: t('loadTimeout.footer'),
  param: 'load_timeout',
  ref: loadTimeout,
  title: t('loadTimeout.title'),
  type: 'number',
}]);

const handleCopy = () => {
  copy(
    fields.value.reduce((acc, field) => {
      const { value } = field.ref;
      return acc + (
        value
          ? `&${field.param}=${value === true ? '1' : encodeURIComponent(value)}`
          : ''
      );
    }, baseUrl.value),
  );
};

preloadAppTgPage({ appId: props.appId });
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <VSection list-bg-color="section-bg">
          <template #header>
            <SectionHeader>
              {{ t('launcherUrl.title') }}
            </SectionHeader>
          </template>
          <VList>
            <ListItem>
              <ListItemStatic>
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    {{ baseUrl }}
                    <template
                      v-for="field in fields.filter(item => item.ref.value)"
                      :key="field.param"
                    >
                      <br>&nbsp;&nbsp;&{{ field.param }}={{
                        field.ref.value === true
                          ? '1'
                          : encodeURIComponent(field.ref.value)
                      }}
                    </template>
                  </ListItemBodyLeftLabel>
                </template>
              </ListItemStatic>
            </ListItem>
          </VList>
          <template #footer>
            <SectionFooter>
              {{ t('launcherUrl.footer') }}
            </SectionFooter>
          </template>
        </VSection>
        <template v-for="field in fields" :key="field.param">
          <VSection
            v-if="typeof field.ref.value === 'string'"
            list-bg-color="section-bg"
            class="mt-4"
          >
            <template #header>
              <SectionHeader>
                {{ field.title }}
              </SectionHeader>
            </template>
            <VList>
              <ListItem>
                <ListItemStatic>
                  <template #bodyLeftInput>
                    <ListItemBodyLeftInput>
                      <ListItemBodyLeftInputElement
                        v-model="field.ref.value"
                        :placeholder="t('optional')"
                        :type="field.type"
                      />
                    </ListItemBodyLeftInput>
                  </template>
                </ListItemStatic>
              </ListItem>
            </VList>
            <template #footer>
              <SectionFooter>
                {{ field.footer }}
              </SectionFooter>
            </template>
          </VSection>

          <VSection v-else list-bg-color="section-bg" class="mt-4">
            <VList>
              <SwitchListItem v-model:checked="field.ref.value" :title="field.title"/>
            </VList>
            <template #footer>
              <SectionFooter>
                {{ field.footer }}
              </SectionFooter>
            </template>
          </VSection>
        </template>
      </PagePaddings>
    </PageContent>
    <template #bottomBar>
      <PageBottomBarTransition>
        <PageBottomBar v-if="isPageEntered">
          <VButton
            palette="filled"
            full-width
            :active="!displayCopied"
            :disabled="displayCopied"
            glass="apple"
            @click="handleCopy"
          >
            <VTypo as="span" variant="body" weight="semibold">
              {{ t(displayCopied ? 'button.copied' : 'button.copy') }}
            </VTypo>
          </VButton>
        </PageBottomBar>
      </PageBottomBarTransition>
    </template>
  </PageRoot>
</template>
