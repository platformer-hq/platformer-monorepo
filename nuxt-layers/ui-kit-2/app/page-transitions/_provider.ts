import type { InjectionKey, Ref } from 'vue';

export interface PageTransitionState {
  /**
   * The number of the latest navigation. A page created after it belongs to it.
   */
  navigation: Readonly<Ref<number>>;
  /**
   * The number of the latest navigation whose page finished entering.
   */
  enteredNavigation: Readonly<Ref<number>>;
}

const key = Symbol('PageTransitionState') as InjectionKey<PageTransitionState>;

export function providePageTransitionState(state: PageTransitionState): void {
  provide(key, state);
}

export function injectPageTransitionState(): PageTransitionState {
  const state = inject(key);
  if (!state) {
    throw new Error('The page is rendered outside of PageTransition');
  }
  return state;
}
