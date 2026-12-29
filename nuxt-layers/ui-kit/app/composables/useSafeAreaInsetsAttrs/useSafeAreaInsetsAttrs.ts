import type { CSSProperties } from 'vue';

import cn from './safe-area-insets.module.scss';
import type {
  UseSafeAreaInsetsAttrsOptions,
  UseSafeAreaInsetsAttrsReturn,
  UseSafeAreaInsetsAttrsSide,
  UseSafeAreaInsetsAttrsSpecificInset,
} from './types';

const sideClasses: Record<UseSafeAreaInsetsAttrsSide, string | undefined> = {
  bottom: cn.bottom,
  left: cn.left,
  right: cn.right,
  top: cn.top,
};

export function useSafeAreaInsetsAttrs(
  options: MaybeRefOrGetter<UseSafeAreaInsetsAttrsOptions>,
): ComputedRef<UseSafeAreaInsetsAttrsReturn> {
  const sides: UseSafeAreaInsetsAttrsSide[] = ['top', 'bottom', 'left', 'right'];

  return computed(() => {
    const values = toValue(options);
    const createReferredCssVar = values.createReferredCssVar || (context => {
      return `--tg-viewport-${{
        csa: 'content-safe-area-inset',
        sa: 'safe-area-inset',
        sum: 'sum-inset',
      }[context.inset]}-${context.side}`;
    });
    const insets = sides.reduce<{
      [Side in UseSafeAreaInsetsAttrsSide]?: UseSafeAreaInsetsAttrsSpecificInset
    }>((acc, side) => {
      const value = values[side];
      if (value) {
        acc[side] = value === true ? 'sum' : value;
      }
      return acc;
    }, {});

    return {
      classes: sides
        .filter(side => insets[side])
        .map(side => sideClasses[side])
        .filter(value => !!value) as string[],
      style: sides.reduce<CSSProperties>((acc, side) => {
        const inset = insets[side];
        if (inset) {
          acc[`--padding-${side}`] = `var(${createReferredCssVar({ inset, side })})`;
        }
        return acc;
      }, {}),
    };
  });
}
