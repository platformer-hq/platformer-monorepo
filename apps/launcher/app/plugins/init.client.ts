import {
  setDebug,
  setTargetOrigin,
  init,
  request,
  themeParams,
  viewport,
  initData,
  miniApp,
  type ThemeParams,
} from '@tma.js/sdk-vue';
import { Result } from '@workspace/result';
import { interceptBrokenEvents, setMiniAppColor } from '@workspace/tma';

import { retrieveLaunchParamsFromHash } from '@/utils/retrieveLaunchParamsFromHash';

/**
 * Time given to the Telegram client to respond to a request, in milliseconds. Clients respond almost
 * at once, but some of them have bugs and may not respond at all.
 */
const REQUEST_TIMEOUT = 2000;

/**
 * @returns Theme parameters requested from the client, or the passed ones if it didn't respond.
 */
async function requestThemeParams(fallback: ThemeParams): Promise<ThemeParams> {
  try {
    const { theme_params: params } = await request('web_app_request_theme', 'theme_changed', {
      timeout: REQUEST_TIMEOUT,
    });
    return params;
  } catch (e) {
    console.error('Unable to request theme params:', e);
    return fallback;
  }
}

/**
 * Mounts the viewport. It provides only safe area insets, so the launcher works without it, in case
 * the client didn't respond.
 */
async function mountViewport() {
  try {
    await viewport.mount({ timeout: REQUEST_TIMEOUT });
    viewport.bindCssVars();
  } catch (e) {
    console.error('Unable to mount the viewport:', e);
  }
}

async function initialize($i18n: unknown) {
  const launchParams = retrieveLaunchParamsFromHash();
  const query = Object.fromEntries(new URLSearchParams(window.location.search));

  const {
    tgWebAppPlatform,
    tgWebAppStartParam,
    tgWebAppThemeParams,
  } = launchParams.parsed;

  // Init eruda.
  if (
    tgWebAppStartParam?.includes('eruda')
    || (
      import.meta.env.DEV && !['tdesktop', 'web', 'weba', 'webk', 'macos'].includes(tgWebAppPlatform)
    )
  ) {
    await import('eruda').then(({ default: eruda }) => {
      eruda.init();
      eruda.position({ x: window.innerWidth - 50, y: window.innerHeight / 2 });
    });
  }

  setDebug(tgWebAppStartParam?.includes('debug') || import.meta.env.DEV);
  setTargetOrigin(import.meta.env.DEV ? '*' : 'https://web.telegram.org');
  init({
    launchParams: {
      ...launchParams.parsed,
      tgWebAppThemeParams: tgWebAppPlatform === 'ios'
        // We use this hack to fix a bug related to dark themes in iOS. For some reason, the initial
        // theme params state there is invalid and contains secondaryBgColor = bgColor. Requesting
        // theme params, the client sends as new ones with valid values.
        ? await requestThemeParams(tgWebAppThemeParams)
        : tgWebAppThemeParams,
    },
  });

  // Intercept broken mini apps events and respond with a correct data.
  interceptBrokenEvents({
    macOS: tgWebAppPlatform === 'macos',
    webK: tgWebAppPlatform === 'web',
  });

  const initialColors = {
    background: miniApp.bgColor(),
    bottomBar: miniApp.bottomBarColor(),
    header: miniApp.headerColor(),
  };

  // Initialize required components.
  initData.restore();
  themeParams.mount();
  themeParams.bindCssVars();
  const applyTheme = (isDark: boolean) => {
    document.documentElement.dataset['theme'] = isDark ? 'dark' : 'light';
  };
  themeParams.isDark.subscribe(applyTheme);
  applyTheme(themeParams.isDark());
  miniApp.mount();
  miniApp.bindCssVars(key => `--tg-app-${key.replace(/[A-Z]/g, match => `-${match.toLowerCase()}`)}`);
  setMiniAppColor('header', 'bg_color');
  setMiniAppColor('background', 'bg_color');
  setMiniAppColor('bottomBar', 'bg_color');
  await mountViewport();

  // Configure the current locale.
  const languageCode = initData.user()?.language_code;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await ($i18n as any).setLocale(
    languageCode === 'en' || languageCode === 'ru' ? languageCode : 'en',
  );

  return { initialColors, launchParams, query };
}

type InitResult = Result<Awaited<ReturnType<typeof initialize>>, Error>;

export default defineNuxtPlugin({
  name: 'init',
  // The return type can't be inferred: the type of `app` depends on what this plugin provides.
  async setup(app): Promise<{ provide: { init: InitResult } }> {
    // An error thrown from a plugin leaves the prerendered page on the screen forever, so it is
    // provided to the page, which displays it.
    let init: InitResult;
    try {
      init = Result.ok(await initialize(app.$i18n));
    } catch (e) {
      console.error('Launcher initialization failed:', e);
      init = Result.err(e instanceof Error ? e : new Error('Unknown error', { cause: e }));
    }
    return { provide: { init } };
  },
});
