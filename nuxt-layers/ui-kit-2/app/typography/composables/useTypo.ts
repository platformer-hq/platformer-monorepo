import type { StyleValue } from 'vue';

import type { AnyColor, Platform } from '~ui-kit-2/types';
import { anyColorToCssColor } from '~ui-kit-2/utils/anyColorToCssColor';

import cn from './typo.module.scss';

export type UseTypoAlign = 'left' | 'right' | 'center';
export type UseTypoVariant = (
  | 'title1'
  | 'title2'
  | 'title3'
  | 'body'
  | 'callout'
  | 'subheadline1'
  | 'subheadline2'
  | 'footnote'
  | 'caption1'
  | 'caption2'
);
export type UseTypoWeight = ('regular' | 'medium' | 'semibold' | 'bold');
/**
 * A variant for all platforms, or variants by platform: `{ apple: 'callout', common: 'body' }`.
 * A platform left out gets no variant.
 */
export type UseTypoVariantOption = UseTypoVariant | Partial<Record<Platform, UseTypoVariant>>;

export interface UseTypoOptions {
  align?: UseTypoAlign;
  /**
   * Maximum lines allowed to display.
   */
  maxLines?: number;
  variant?: UseTypoVariantOption;
  weight?: UseTypoWeight;
  /**
   * Text color. A utility passed through `class` (`text-(--hint-color)`) works as well.
   */
  color?: AnyColor;
}

export interface UseTypoReturn {
  classes: string[];
  style: StyleValue;
}

const variantClasses: Record<UseTypoVariant, string | undefined> = {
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

const platformVariantClasses: Record<Platform, Record<UseTypoVariant, string | undefined>> = {
  apple: {
    body: cn.appleBody,
    callout: cn.appleCallout,
    caption1: cn.appleCaption1,
    caption2: cn.appleCaption2,
    footnote: cn.appleFootnote,
    subheadline1: cn.appleSubheadline1,
    subheadline2: cn.appleSubheadline2,
    title1: cn.appleTitle1,
    title2: cn.appleTitle2,
    title3: cn.appleTitle3,
  },
  common: {
    body: cn.commonBody,
    callout: cn.commonCallout,
    caption1: cn.commonCaption1,
    caption2: cn.commonCaption2,
    footnote: cn.commonFootnote,
    subheadline1: cn.commonSubheadline1,
    subheadline2: cn.commonSubheadline2,
    title1: cn.commonTitle1,
    title2: cn.commonTitle2,
    title3: cn.commonTitle3,
  },
};

const weightClasses: Record<UseTypoWeight, string | undefined> = {
  bold: cn.bold,
  medium: cn.medium,
  regular: cn.regular,
  semibold: cn.semibold,
};

const alignClasses: Record<UseTypoAlign, string | undefined> = {
  center: cn.center,
  left: cn.left,
  right: cn.right,
};

function getVariantClasses(variant: UseTypoVariantOption | undefined): (string | undefined)[] {
  if (typeof variant !== 'object') {
    return [variant && variantClasses[variant]];
  }
  return (Object.keys(platformVariantClasses) as Platform[]).map(platform => {
    const platformVariant = variant[platform];
    return platformVariant && platformVariantClasses[platform][platformVariant];
  });
}

/**
 * Returns classes (see ./typo.module.scss) and inline styles applying the typography
 * options to an element.
 */
export function useTypo(
  options: MaybeRefOrGetter<UseTypoOptions>,
): ComputedRef<UseTypoReturn> {
  return computed(() => {
    const opts = toValue(options);
    const { color, maxLines, variant } = opts;
    const isClamped = typeof maxLines === 'number' && maxLines > 1;
    const classes = [
      cn.root,
      ...getVariantClasses(variant),
      opts.weight && weightClasses[opts.weight],
      opts.align && alignClasses[opts.align],
      maxLines === 1 && cn.singleLine,
      isClamped && cn.clamped,
    ];

    return {
      classes: classes.filter((value): value is string => !!value),
      style: {
        '--max-lines': isClamped ? maxLines : undefined,
        color: color && anyColorToCssColor(color),
      },
    };
  });
}
