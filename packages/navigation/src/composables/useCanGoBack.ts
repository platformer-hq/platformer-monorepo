import { computed } from 'vue';
import { useRouter } from 'vue-router';

/**
 * @returns Whether the history has an in-app location before the current one, so `router.back()`
 * stays in the app. It's false when the app was opened on the current location.
 */
export function useCanGoBack() {
  const router = useRouter();
  return computed(() => {
    // The history state isn't reactive, but it changes only with the current route, which is
    // read here to re-evaluate the flag. Vue Router updates the state before the route.
    void router.currentRoute.value;
    // Vue Router keeps the previous in-app location in the history state.
    return typeof router.options.history.state.back === 'string';
  });
}
