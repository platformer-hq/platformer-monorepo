import type { RouteLocationRaw } from 'vue-router';

import { createSkippedPageTransitionState } from '../_skipPageTransition';

type RouteLocationObject = Exclude<RouteLocationRaw, string>;

/**
 * @returns A function marking a route location to be navigated to without the page transition.
 * The mark is kept in the history entry, so leaving the page back skips the transition too.
 * @example
 * const withoutPageTransition = useWithoutPageTransition();
 * navigateTo(withoutPageTransition({ name: PageNames.Home }));
 */
export function useWithoutPageTransition() {
  const router = useRouter();

  return (location: RouteLocationObject): RouteLocationObject => {
    const { fullPath } = router.resolve(location);
    return {
      ...location,
      state: { ...location.state, ...createSkippedPageTransitionState(fullPath) },
    };
  };
}
