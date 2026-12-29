import { createProvider } from '@workspace/utils';
import type { DeepReadonly } from 'vue';

import type { UsePageTransitionState } from '~ui-kit/composables/usePageTransition';

export const { inject: injectPageTransition, provide: providePageTransition } = createProvider<{
  state: DeepReadonly<ComputedRef<UsePageTransitionState>>;
  enteredPage: DeepReadonly<ComputedRef<string | symbol | undefined>>;
}>();
