import { miniApp, useComputed } from '@tma.js/sdk-vue';

/**
 * @returns True if the current theme is considered dark.
 */
export function useIsDark() {
  return useComputed(miniApp.isDark);
}
