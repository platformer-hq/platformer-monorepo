import { isColorDark, postEvent, retrieveLaunchParams } from '@tma.js/sdk-vue';

const { tgWebAppThemeParams } = retrieveLaunchParams();

Object.entries(tgWebAppThemeParams).forEach(([key, value]) => {
  if (value) {
    document.documentElement.style.setProperty(
      `--tg-theme-${key.replace(/_[a-z]/g, match => `-${match[1]}`)}`,
      value,
    );
  }
});

// TODO: Save theme params changes.

const { bg_color: bgColor } = tgWebAppThemeParams;
if (bgColor) {
  // Styles tell the themes apart by this attribute. The "init" plugin keeps it up to date.
  document.documentElement.dataset['theme'] = isColorDark(bgColor) ? 'dark' : 'light';
  postEvent('web_app_set_header_color', { color_key: 'bg_color' });
  postEvent('web_app_set_background_color', { color: bgColor });
  postEvent('web_app_set_bottom_bar_color', { color: bgColor });
}
