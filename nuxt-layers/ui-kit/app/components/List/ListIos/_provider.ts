import type { ComputedRef } from 'vue';

export const { inject: injectListItemOptions, provide: provideListItemOptions } = createProvider<{
  large: ComputedRef<boolean>;
}>();
