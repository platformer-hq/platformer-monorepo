import { inject, provide, type ComputedRef, type InjectionKey } from 'vue';

export type RoutingDirection = 'initial' | 'forward' | 'backward';

interface RoutingState {
  direction: ComputedRef<RoutingDirection>;
}

const routingStateKey = Symbol() as InjectionKey<RoutingState>;

export function injectRoutingState(): RoutingState {
  const state = inject(routingStateKey);
  if (state === undefined) {
    throw new Error('Routing state was not provided');
  }
  return state;
}

export function provideRoutingState(state: RoutingState): void {
  provide(routingStateKey, state);
}
