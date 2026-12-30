import { miniApp, type AnyColor } from '@tma.js/sdk-vue';

/**
 * Sets the mini app UI element color. Does nothing if the `miniApp` component is not mounted, or
 * the Telegram client doesn't support changing this color.
 * @param element - UI element to change.
 * @param color - color or theme parameters key.
 * @throws {UnknownThemeParamsKeyError} The theme has no color with the passed key.
 */
export function setMiniAppColor(
  element: 'background' | 'bottomBar' | 'header',
  color: AnyColor,
): void {
  const setColor = {
    background: miniApp.setBgColor,
    bottomBar: miniApp.setBottomBarColor,
    header: miniApp.setHeaderColor,
  }[element];
  if (!miniApp.isMounted() || !setColor.isSupported()) {
    return;
  }
  // The client accepts only these two keys as is. Any other header color is sent as RGB, which
  // is supported since a later version than the method itself.
  if (
    element === 'header'
    && !['bg_color', 'secondary_bg_color'].includes(color)
    && !miniApp.setHeaderColor.supports('rgb')
  ) {
    return;
  }
  setColor(color);
}
