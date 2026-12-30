import type { DeepReadonly } from 'vue';

import type { UsePageTransitionState } from '~ui-kit/composables/usePageTransition';
import { createProvider } from '~ui-kit/utils/createProvider';

export const { inject: injectPageTransition, provide: providePageTransition } = createProvider<{
  state: DeepReadonly<ComputedRef<UsePageTransitionState>>;
  enteredPage: DeepReadonly<ComputedRef<string | symbol | undefined>>;
}>();
