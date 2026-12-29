import { createProvider } from '@workspace/utils';
import type { ComputedRef } from 'vue';

export type RoutingDirection = 'initial' | 'forward' | 'backward';

export const { inject: injectRoutingState, provide: provideRoutingState } = createProvider<{
  direction: ComputedRef<RoutingDirection>;
}>();
