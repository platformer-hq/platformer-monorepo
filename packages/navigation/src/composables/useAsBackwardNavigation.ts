import { injectRoutingState } from '../routing-state.js';

/**
 * @returns A function running `navigate` so that its navigation counts as a backward one, though
 * it pushes or replaces a history entry. Use it to go back to a page that is not in the history:
 * the page transition plays backward and the page restores its scroll position.
 * @example
 * const asBackwardNavigation = useAsBackwardNavigation();
 * asBackwardNavigation(() => navigateToHomePage({ replace: true }));
 */
export function useAsBackwardNavigation() {
  const { isBackwardNavigationPending } = injectRoutingState();

  return async <T>(navigate: () => T): Promise<Awaited<T>> => {
    isBackwardNavigationPending.value = true;
    try {
      return await navigate();
    } finally {
      // The navigation may have failed or not have happened at all.
      isBackwardNavigationPending.value = false;
    }
  };
}
