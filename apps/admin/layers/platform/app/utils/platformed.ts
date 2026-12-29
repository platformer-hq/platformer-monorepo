/* eslint-disable @typescript-eslint/no-explicit-any */
import { defineComponent, h, ref, type Component } from 'vue';
import type { ComponentExposed } from 'vue-component-type-helpers';

import type { KnownPlatform } from '../types.js';

interface Options<C> extends Partial<Record<KnownPlatform, C>> {
  fallback: C;
}

export function platformed<C extends Component>({ android, fallback, ios }: Options<C>): C {
  return defineComponent({
    name: 'Platformed',
    setup(props, { attrs, expose, slots }) {
      const platform = useTmaPlatform();
      const innerRef = ref<ComponentExposed<C>>();

      expose(
        new Proxy({}, {
          get(_, prop) {
            const instance = innerRef.value;
            const v = instance?.[prop];
            return typeof v === 'function'
              ? (...args: any[]) => v.apply(instance, args)
              : v;
          },
          has(_, prop) {
            return innerRef.value ? prop in innerRef.value : false;
          },
          set(_, prop, value) {
            if (!innerRef.value) {
              return false;
            }
            innerRef.value[prop] = value;
            return true;
          },
        }),
      );

      return () => {
        return h(
          ({ android, ios })[platform.value.mapped] || fallback,
          {
            ref: innerRef,
            ...(attrs as any),
            ...(props as any),
          },
          slots,
        );
      };
    },
  }) as unknown as C;
}
