import type { ComputedRef, InjectionKey } from 'vue';

import type { AnyColor, Platform } from '~ui-kit-2/types';

export interface ListItemOptions {
  large: ComputedRef<boolean>;
  separator: ComputedRef<Platform | 'all' | false>;
  separatorColor: ComputedRef<AnyColor>;
}

const key = Symbol('ListItemOptions') as InjectionKey<ListItemOptions>;

export function provideListItemOptions(options: ListItemOptions): void {
  provide(key, options);
}

export function injectListItemOptions(): ListItemOptions {
  const options = inject(key);
  if (!options) {
    throw new Error('ListItem options were not provided');
  }
  return options;
}
