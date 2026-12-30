import { useRouter } from 'vue-router';

import { useAsBackwardNavigation } from './useAsBackwardNavigation.js';
import { useCanGoBack } from './useCanGoBack.js';

/**
 * @returns A function going back in history, or running `fallback` when the app was opened on
 * the current page and there is nothing in the app to go back to. The fallback navigation is
 * animated as a backward one.
 * @example
 * const navigateBack = useNavigateBack();
 * navigateBack(() => navigateToHomePage({ replace: true }));
 */
export function useNavigateBack() {
  const router = useRouter();
  const asBackwardNavigation = useAsBackwardNavigation();
  const canGoBack = useCanGoBack();

  return async (fallback: () => unknown): Promise<void> => {
    if (canGoBack.value) {
      router.back();
      return;
    }
    await asBackwardNavigation(fallback);
  };
}
