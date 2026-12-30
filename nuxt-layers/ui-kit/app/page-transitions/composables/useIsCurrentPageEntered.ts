import type { ComputedRef } from 'vue';

import { injectPageTransitionState } from '../_provider';

/**
 * @returns True once the page calling it finished its page transition. The page shown first
 * and pages navigated to without the transition are entered right away. A leaving page stays
 * entered.
 */
export function useIsCurrentPageEntered(): ComputedRef<boolean> {
  const { enteredNavigation, navigation } = injectPageTransitionState();
  const pageNavigation = navigation.value;
  return computed(() => enteredNavigation.value >= pageNavigation);
}
