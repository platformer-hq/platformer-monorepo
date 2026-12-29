import type {
  UseTypographyIosAttrsOptions,
  UseTypographyIosAttrsReturn,
  UseTypographyIosAttrsVariant,
  UseTypographyIosAttrsWeight,
} from './types';
import cn from './typography-ios.module.scss';

const variantClasses: Record<UseTypographyIosAttrsVariant, string | undefined> = {
  body: cn.body,
  callout: cn.callout,
  caption1: cn.caption1,
  caption2: cn.caption2,
  footnote: cn.footnote,
  subheadline1: cn.subheadline1,
  subheadline2: cn.subheadline2,
  title1: cn.title1,
  title2: cn.title2,
  title3: cn.title3,
};

const weightClasses: Record<UseTypographyIosAttrsWeight, string | undefined> = {
  bold: cn.bold,
  medium: cn.medium,
  regular: cn.regular,
  semibold: cn.semibold,
};

export function useTypographyIosAttrs(
  options: MaybeRefOrGetter<UseTypographyIosAttrsOptions>,
): ComputedRef<UseTypographyIosAttrsReturn> {
  const baseAttrs = useTypographyBaseAttrs(options);

  return computed(() => {
    const { rounded, variant, weight } = toValue(options);
    const { classes, style } = baseAttrs.value;
    return {
      classes: [
        cn.root,
        variant && variantClasses[variant],
        weight && weightClasses[weight],
        rounded && cn.rounded,
        ...classes,
      ].filter(value => !!value) as string[],
      style,
    };
  });
}
