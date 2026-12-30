<script setup lang="ts">
import { ApiGraphQLResponseError } from '@workspace/api';
import type * as v from 'valibot';

import platformerLogoSrc from '@/assets/platformer-logo.svg?url';

import LauncherStateBottomBar from './LauncherStateBottomBar.vue';
import LauncherStateMessage from './LauncherStateMessage.vue';
import LauncherStateStatusIcon from './LauncherStateStatusIcon.vue';
import LauncherStateTitle from './LauncherStateTitle.vue';

export type LauncherStateState = (
// eslint-disable-next-line @typescript-eslint/no-explicit-any
  | { kind: 'config-invalid'; error: v.ValiError<any> }
  | { kind: 'init-data-missing' }
  | { kind: 'init-error'; error: Error }
  | { kind: 'unknown-error'; error: Error }
  | { kind: 'loading'; step: 'getting-data' | 'waiting-load' }
  | { kind: 'app-not-found' }
  | { kind: 'app-device-inaccessible' }
  | { kind: 'app-timeout'; timeout: number }
  | { kind: 'app-error' }
  | { kind: 'app-http-url'; type: 'error' | 'warning'; url: string }
  | { kind: 'api-error'; error: Error }
  | { kind: 'api-timeout'; timeout: number }
  | { kind: 'initial' }
);

const props = defineProps<{
  data?: {
    iconUrl?: string;
  };
  state: LauncherStateState;
}>();
defineEmits<{ retry: [] }>();

const { t } = useI18n({
  messages: {
    en: {
      apiError: {
        known: {
          message: 'Request error: {error}',
        },
        unknown: {
          message: 'Unknown request error',
        },
      },
      apiTimeout: {
        message: 'Failed to get app information (timed out {timeout}ms)',
      },
      appDeviceInaccessible: {
        message: 'The application is inaccessible on your device',
        title: 'Nothing here',
      },
      appError: {
        message: 'An unknown error occurred while loading the application',
      },
      appHttpUrl: {
        error: {
          message: 'Due to web restrictions, Platformer doesn\'t support HTTP links in web clients. Try using an HTTPS link or a different client',
        },
        title: 'HTTP URL detected',
        warning: {
          message: 'Due to web restrictions, Platformer doesn\'t support HTTP links, but can redirect you to them.\n\nIn this case Platformer\'s functionality will be unavailable',
        },
      },
      appNotFound: {
        message: 'This application was not found',
        title: 'App not found',
      },
      appTimeout: {
        message: 'The app took too long to load',
      },
      configInvalid: {
        title: 'Incorrect launcher configuration',
      },
      defaultErrorMessage: 'Unknown error occurred{error}',
      defaultErrorTitle: 'Something went wrong',
      initDataMissing: {
        message: 'It is the most likely that the application was launched improperly',
        title: 'Init data is missing',
      },
      initError: {
        message: 'Failed to start the launcher. Try closing the application and opening it again',
      },
      loading: {
        gettingData: {
          message: 'Getting app information',
        },
        title: 'Loading application',
        waitingLoad: {
          message: 'Waiting for the app to load',
        },
      },
    },
    ru: {
      apiError: {
        known: {
          message: 'Ошибка отправки запроса: {error}',
        },
        unknown: {
          message: 'Неизвестная ошибка отправки запроса',
        },
      },
      apiTimeout: {
        message: 'Не удалось получить информацию о приложении (время истекло {timeout}мс)',
      },
      appDeviceInaccessible: {
        message: 'Приложение недоступно на Вашем устройстве',
        title: 'Тут пусто',
      },
      appError: {
        message: 'Произошла неизвестная ошибка при загрузке приложения',
      },
      appHttpUrl: {
        error: {
          message: 'Из-за веб-ограничений, Платформер не поддерживает HTTP-ссылки в веб-клиентах. Попробуйте указать HTTPS-ссылку, или использовать другой клиент',
        },
        title: 'Обнаружена HTTP-ссылка',
        warning: {
          message: 'Платформер не поддерживает HTTP-ссылки из-за веб-ограничений, но может перенаправить Вас на них.\n\nВ этом случае функционал Платформера не будет доступен',
        },
      },
      appNotFound: {
        message: 'Это приложение не было найдено',
        title: 'Приложение не найдено',
      },
      appTimeout: {
        message: 'Загрузка приложения оказалась слишком долгой',
      },
      configInvalid: {
        title: 'Некорректная настройка лаунчера',
      },
      defaultErrorMessage: 'Произошла неизвестная ошибка{error}',
      defaultErrorTitle: 'Что-то пошло не так',
      initDataMissing: {
        message: 'Скорее всего приложение было запущено некорректно',
        title: 'Данные инициализации отсутствуют',
      },
      initError: {
        message: 'Не удалось запустить лаунчер. Попробуйте закрыть приложение и открыть его снова',
      },
      loading: {
        gettingData: {
          message: 'Получение информации о приложении',
        },
        title: 'Загрузка приложения',
        waitingLoad: {
          message: 'Ожидание загрузки приложения',
        },
      },
    },
  },
});

const redirecting = ref(false);

const icon = computed<'loading' | 'warning' | 'error' | undefined>(() => {
  const { state } = props;
  switch (state.kind) {
    case 'loading':
      return 'loading';
    case 'app-http-url':
      return state.type;
    case 'app-not-found':
    case 'app-device-inaccessible':
    case 'initial':
      return;
    default:
      return 'error';
  }
});
const canRetry = computed(() => {
  const { state } = props;
  return [
    'unknown-error',
    'app-not-found',
    'app-device-inaccessible',
    'app-timeout',
    'app-error',
    'api-error',
    'api-timeout',
  ].includes(state.kind)
  || (state.kind === 'app-http-url' && state.type === 'error');
});
const canRedirect = computed(() => {
  return props.state.kind === 'app-http-url' && props.state.type === 'warning';
});
const texts = computed<
  | { kind: 'static'; title: string; message: string }
  | { kind: 'server-error'; title: string; message: string; codes?: string[] }
  | { kind: 'none' }
>(() => {
  const { state } = props;
  let title: string;
  let message: string;

  switch (state.kind) {
    case 'initial':
      return { kind: 'none' };
    case 'api-error': {
      const errorMessage = ApiGraphQLResponseError.is(state.error)
        ? state.error.response?.errors?.[0]?.message
        : undefined;
      return {
        codes: ApiGraphQLResponseError.is(state.error)
          ? state.error.response.errors?.reduce<string[]>((acc, e) => {
            if (typeof e.extensions.code === 'string') {
              acc.push(e.extensions.code);
            }
            return acc;
          }, []) || []
          : [],
        kind: 'server-error',
        message: errorMessage
          ? t('apiError.known.message', { error: errorMessage })
          : t('apiError.unknown.message'),
        title: t('defaultErrorTitle'),
      };
    }
    case 'loading':
      title = t('loading.title');
      message = t(state.step === 'waiting-load'
        ? 'loading.waitingLoad.message'
        : 'loading.gettingData.message');
      break;
    case 'config-invalid':
      title = t('configInvalid.title');
      message = state.error.message;
      break;
    case 'app-http-url':
      title = t('appHttpUrl.title');
      message = state.type === 'error'
        ? t('appHttpUrl.error.message')
        : t('appHttpUrl.warning.message');
      break;
    case 'api-timeout':
      title = t('defaultErrorTitle');
      message = t('apiTimeout.message', { timeout: state.timeout });
      break;
    case 'app-timeout':
      title = t('defaultErrorTitle');
      message = t('appTimeout.message', { timeout: state.timeout });
      break;
    case 'app-device-inaccessible':
    case 'app-not-found':
    case 'init-data-missing':
    case 'init-error':
    case 'app-error':
      [title, message] = ({
        'app-device-inaccessible': [
          t('appDeviceInaccessible.title'),
          t('appDeviceInaccessible.message'),
        ],
        'app-error': [t('defaultErrorTitle'), t('appError.message')],
        'app-not-found': [t('appNotFound.title'), t('appNotFound.message')],
        'init-data-missing': [t('initDataMissing.title'), t('initDataMissing.message')],
        'init-error': [t('defaultErrorTitle'), t('initError.message')],
      } as const)[state.kind];
      break;
    default:
      title = t('defaultErrorTitle');
      message = t('defaultErrorMessage', {
        error: state.error.cause instanceof Error
          ? `: ${state.error.cause.message}`
          : '',
      });
  }
  return { kind: 'static', message, title };
});
const contentKey = computed(() => {
  const { state } = props;
  const { kind } = state;
  if (kind === 'app-http-url') {
    return `${kind}-${state.type}`;
  }
  return kind;
});

const handleRedirect = () => {
  if (props.state.kind === 'app-http-url') {
    redirecting.value = true;
    const { url } = props.state;
    console.log('Navigating:', url);
    setTimeout(() => {
      window.location.href = url;
    }, 1000);
  }
};
</script>

<template>
  <div :class="cn.root">
    <div :class="cn.body">
      <div class="relative">
        <div :class="cn.image">
          <ShimmerBox v-if="!data" class="size-full"/>
          <VImage
            v-else
            :src="data.iconUrl || platformerLogoSrc"
            width="100%"
            height="100%"
            loading="eager"
            :placeholder="data.iconUrl ? 'shimmer' : false"
          >
            <template #fallback>
              <img class="size-full" :src="platformerLogoSrc" alt="">
            </template>
          </VImage>
        </div>
        <LauncherStateStatusIcon :status="icon"/>
      </div>
      <Transition
        :enter-active-class="cn.contentEnterActive"
        :leave-active-class="cn.contentLeaveActive"
        mode="out-in"
        appear
      >
        <div :key="contentKey" class="text-center text-balance">
          <template v-if="texts.kind !== 'none'">
            <LauncherStateTitle>
              {{ texts.title }}
            </LauncherStateTitle>
            <LauncherStateMessage>
              {{ texts.message }}<template v-if="texts.kind === 'server-error' && texts.codes?.length">
                <VTypo as="span" weight="semibold">
                  ({{ texts.codes.join(', ') }})
                </VTypo>
              </template>
            </LauncherStateMessage>
          </template>
        </div>
      </Transition>
    </div>
    <ClientOnly>
      <LauncherStateBottomBar
        :action="redirecting
          ? 'redirecting'
          : canRetry
            ? 'retry'
            : canRedirect
              ? 'redirect'
              : undefined"
        @redirect="handleRedirect"
        @retry="$emit('retry')"
      />
    </ClientOnly>
  </div>
</template>

<style lang="scss" module="cn">
@keyframes contentEnter {
  0% {
    max-height: 0;
    opacity: 0;
    transform: scale(0.95);
  }

  50% {
    transform: scale(1.05);
  }

  100% {
    max-height: 260px;
    opacity: 1;
    transform: scale(1);
  }
}

// Spelled out instead of reusing the enter keyframes with `reverse`: reversing also flips the
// easing, so `ease-out` would play as `ease-in`.
@keyframes contentLeave {
  0% {
    max-height: 260px;
    opacity: 1;
    transform: scale(1);
  }

  50% {
    transform: scale(1.05);
  }

  100% {
    max-height: 0;
    opacity: 0;
    transform: scale(0.95);
  }
}

@layer components {
  .root {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-rows: 1fr auto;
    padding-top: insets.$top;
    background: var(--page-bg-color);
  }

  // The bottom bar applies the side insets itself.
  .body {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding-right: calc(16px + insets.$right);
    padding-left: calc(16px + insets.$left);
  }

  .image {
    width: 80px;
    height: 80px;
    border-radius: 16px;
    overflow: hidden;
  }

  .contentEnterActive {
    animation: contentEnter 300ms ease-out;
  }

  .contentLeaveActive {
    animation: contentLeave 300ms ease-out;
  }

  .contentEnterActive,
  .contentLeaveActive {
    // Without an animation Vue swaps the texts at once.
    @include motion.reduced {
      animation: none;
    }
  }
}
</style>
