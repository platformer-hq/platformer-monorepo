import type {
  UseTypographyAndroidAttrsOptions,
  UseTypographyAndroidAttrsReturn,
  UseTypographyAndroidAttrsVariant,
  UseTypographyAndroidAttrsWeight,
} from './types';
import cn from './typography-android.module.scss';

const variantClasses: Record<UseTypographyAndroidAttrsVariant, string | undefined> = {
  body: cn.body,
  callout: undefined,
  caption1: cn.caption1,
  caption2: cn.caption2,
  footnote: undefined,
  subheadline1: cn.subheadline1,
  subheadline2: cn.subheadline2,
  title1: cn.title1,
  title2: cn.title2,
  title3: cn.title3,
};

const weightClasses: Record<UseTypographyAndroidAttrsWeight, string | undefined> = {
  medium: cn.medium,
  regular: cn.regular,
};

export function useTypographyAndroidAttrs(
  options: MaybeRefOrGetter<UseTypographyAndroidAttrsOptions>,
): ComputedRef<UseTypographyAndroidAttrsReturn> {
  const baseAttrs = useTypographyBaseAttrs(options);

  return computed(() => {
    const { mono, variant, weight } = toValue(options);
    const { classes, style } = baseAttrs.value;
    return {
      classes: [
        cn.root,
        variant && variantClasses[variant],
        weight && weightClasses[weight],
        mono && cn.mono,
        ...classes,
      ].filter(value => !!value) as string[],
      style,
    };
  });
}
