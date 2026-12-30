<script setup lang="ts">
import { hapticFeedback } from '@tma.js/sdk-vue';
import { TimeoutError } from '@workspace/api';

import prerenderScriptUrl from '@/scripts/prerender?script-url';

import type { HashLaunchParams } from '@/utils/retrieveLaunchParamsFromHash';

import AppFrame from './_app-frame/AppFrame.vue';
import { useAppData } from './_composables/useAppData';
import { useAppUrl } from './_composables/useAppUrl';
import { useInitDataSanitized } from './_composables/useInitDataSanitized';
import { useLauncherOptions } from './_composables/useLauncherOptions';
import LauncherState, { type LauncherStateState } from './_launcher-state/LauncherState.vue';
import { appendLaunchParams } from './_utils/appendLaunchParams';

useHead({
  meta: [{
    content: 'width=device-width, initial-scale=1, user-scalable=no',
    name: 'viewport',
  }],
});

// The script must run once, before the app loads, so only the server renders it. On the client,
// Unhead wouldn't recognize the rendered tag, because nuxt-security adds `integrity` or `nonce`
// to it, and would insert the script again.
if (import.meta.server) {
  useHead({
    script: [{ src: prerenderScriptUrl, tagPosition: 'bodyOpen' }],
  });
}

const launcherOptions = useLauncherOptions();

// Launch parameters are retrieved in the "init" plugin before the router corrupts the hash part.
const { $init } = useNuxtApp();
const launchParams = shallowRef<HashLaunchParams['parsed']>();
const launchParamsRaw = ref<string>();
const initDataRaw = ref<string>();
const frameSrc = ref<{ kind: 'original' | 'fallback'; src: string }>();
// The first render must match the prerendered markup, so the state always starts as "initial".
const state = ref<LauncherStateState | { kind: 'ready' }>({ kind: 'initial' });

onErrorCaptured(error => {
  state.value = { error, kind: 'unknown-error' };
  return false;
});

const initDataSanitized = useInitDataSanitized(initDataRaw);
const extractedOptions = computed(() => (
  launcherOptions.value.kind === 'options'
    ? launcherOptions.value.options
    : undefined
));

const handleApiError = (error: Error) => {
  state.value = TimeoutError.is(error)
    ? { kind: 'api-timeout', timeout: error.data.timeout }
    : { error, kind: 'api-error' };
  if (extractedOptions.value?.fallbackUrl) {
    frameSrc.value = { kind: 'fallback', src: extractedOptions.value.fallbackUrl };
  }
  hapticError();
};

const { data: appData, isLoading: isLoadingAppData } = useAppData({
  onError: handleApiError,
  params() {
    if (extractedOptions.value) {
      const { appId, initTimeout } = extractedOptions.value;
      return { appId, timeout: initTimeout };
    }
  },
});
const { refetch: refetchAppUrl } = useAppUrl({
  onError: handleApiError,
  onStarted() {
    state.value = { kind: 'loading', step: 'getting-data' };
  },
  onSuccess({ app }) {
    if (!app) {
      state.value = { kind: 'app-not-found' };
      return;
    }
    if (!app.url) {
      state.value = { kind: 'app-device-inaccessible' };
      return;
    }
    const appUrl = appendLaunchParams(
      app.url,
      launchParamsRaw.value || '',
      extractedOptions.value?.queryLp || false,
    );
    if (!app.url.startsWith('http://')) {
      state.value = { kind: 'loading', step: 'waiting-load' };
      frameSrc.value = { kind: 'original', src: appUrl };
      return;
    }
    let isWeb = true;
    try {
      isWeb = window.self !== window.top;
    } catch {
      /* none */
    }
    state.value = {
      kind: 'app-http-url',
      type: isWeb ? 'error' : 'warning',
      url: appUrl,
    };
    if (state.value.type === 'error') {
      hapticError();
    }
  },
  params() {
    return extractedOptions.value && !!launchParams.value && !!initDataSanitized.value
      ? {
        appId: extractedOptions.value.appId,
        initData: initDataSanitized.value,
        platform: launchParams.value.tgWebAppPlatform,
        timeout: extractedOptions.value.initTimeout,
      }
      : undefined;
  },
});

onMounted(() => {
  if (launcherOptions.value.kind === 'error') {
    state.value = { error: launcherOptions.value.error, kind: 'config-invalid' };
    return;
  }
  launchParams.value = $init.launchParams.parsed;
  launchParamsRaw.value = $init.launchParams.raw;
  initDataRaw.value = $init.launchParams.initDataRaw;
});

const hapticError = () => {
  if (hapticFeedback.isSupported()) {
    hapticFeedback.notificationOccurred('error');
  }
};
</script>

<template>
  <div class="h-screen w-screen">
    <Transition :leave-active-class="cn.leaveActive">
      <LauncherState
        v-if="state.kind !== 'ready'"
        :data="isLoadingAppData ? undefined : {
          iconUrl: appData?.app?.splashScreenIconUrl || undefined
        }"
        :state
        @retry="refetchAppUrl()"
      />
    </Transition>
    <AppFrame
      v-if="frameSrc && extractedOptions"
      :init-timeout="extractedOptions.loadTimeout"
      :src="frameSrc.src"
      @ready="state = {kind: 'ready'}"
      @error="
        state = {kind: 'app-error'};
        hapticError();
      "
      @timeout="
        state = {kind: 'app-timeout', timeout: extractedOptions.loadTimeout};
        hapticError();
      "
    />
  </div>
</template>

<style lang="scss" module="cn">
@layer components {
  .leaveActive {
    animation: leave 300ms ease-out;

    @include motion.reduced {
      animation: none;
    }
  }
}

@keyframes leave {
  0% {
    clip-path: circle(100% at 50% 50%);
    opacity: 1;
    transform: scale(1);
  }

  50% {
    clip-path: circle(10% at 50% 50%);
  }

  100% {
    clip-path: circle(0% at 50% 50%);
    opacity: 0;
    transform: scale(1.05);
  }
}
</style>
