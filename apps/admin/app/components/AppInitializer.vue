<script setup lang="ts">
import {
  backButton,
  setDebug,
  setTargetOrigin,
  init,
  request,
  themeParams,
  viewport,
  initData,
  swipeBehavior,
  miniApp,
  type Computed,
  type DeepReadonly,
} from '@tma.js/sdk-vue';
import { interceptBrokenEvents } from '@workspace/tma';

defineSlots<{
  default(): unknown;
}>();

const tmaStore = useTmaStore();
const { setLocale } = useI18n();

// Init eruda.
await callOnce(async () => {
  if (
    tmaStore.startParam.includes('eruda')
    || (
      import.meta.env.DEV
        && !['tdesktop', 'web', 'weba', 'webk', 'macos'].includes(tmaStore.launchParams.tgWebAppPlatform)
    )
  ) {
    await import('eruda').then(({ default: eruda }) => {
      eruda.init();
      eruda.position({ x: window.innerWidth - 50, y: window.innerHeight / 2 });
    });
  }
});

// Initializing the SDK.
await callOnce(async () => {
  const { launchParams, startParam } = tmaStore;
  // Only for working around the bugs of specific clients. The platform of the interface is detected
  // by the ui-kit.
  const { tgWebAppPlatform } = launchParams;

  // Configure @tma.js SDK.
  setDebug(startParam.includes('debug') || import.meta.env.DEV);
  setTargetOrigin(import.meta.env.DEV ? '*' : 'https://tgl.mini-apps.store');
  init({
    launchParams: {
      ...launchParams,
      tgWebAppThemeParams: tgWebAppPlatform === 'ios'
        // We use this hack to fix a bug related to dark themes in iOS. For some reason, the initial
        // theme params state there is invalid and contains secondaryBgColor = bgColor. Requesting
        // theme params, the client sends as new ones with valid values.
        ? (await request('web_app_request_theme', 'theme_changed')).theme_params
        : launchParams.tgWebAppThemeParams,
    },
  });

  // In dev mode we don't use Platformer's launcher, so we need to intercept broken
  // mini apps events.
  if (import.meta.dev) {
    interceptBrokenEvents({
      macOS: tgWebAppPlatform === 'macos',
      webK: tgWebAppPlatform === 'web',
    });
  }

  // Initialize required components.
  initData.restore();
  backButton.mount();
  if (swipeBehavior.isSupported()) {
    swipeBehavior.mount();
    swipeBehavior.disableVertical();
  }
  themeParams.mount();
  themeParams.bindCssVars();
  miniApp.mount();
  miniApp.bindCssVars(key => `--tg-app-${key.replace(/[A-Z]/g, match => `-${match.toLowerCase()}`)}`);
  await viewport.mount();
  viewport.bindCssVars();
  viewport.expand();

  // Set the color scheme required by styles.
  function subAndApplyToValue<T>(
    source: Computed<T>,
    fn: (value: DeepReadonly<T>) => void,
  ) {
    source.subscribe(fn);
    fn(source());
  }

  subAndApplyToValue(themeParams.isDark, isDark => {
    document.documentElement.dataset['theme'] = isDark ? 'dark' : 'light';
  });
});

// Configuring the current locale.
await callOnce(async () => {
  const localeResult = await csGetLocale();
  if (!localeResult.ok) {
    console.error('Error when restoring locale from the cloud storage', localeResult.error);
  }
  let locale = localeResult.ok ? localeResult.data : undefined;
  if (!locale) {
    const languageCode = initData.user()?.language_code;
    if (isKnownLocale(languageCode)) {
      locale = languageCode;
    }
  }
  await setLocale(locale || 'en');
});
</script>

<template>
  <slot/>
</template>
